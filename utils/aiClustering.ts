
// util/aiClustering.ts

import { Paper } from '../types';

interface Cluster {
    id: string;
    name: string;
    papers: Paper[];
    centroid: number[]; // Vector promedio del cluster
}

// Stopwords extendidos (Español + Inglés + Académicos)
const STOPWORDS = new Set([
    'de', 'la', 'el', 'en', 'y', 'a', 'los', 'del', 'las', 'un', 'una', 'por', 'para', 'con', 'no', 'si', 'su', 'es', 'al', 'lo', 'como', 'más', 'pero', 'sus', 'le', 'ya', 'o', 'fue', 'este', 'ha', 'me', 'si', 'sobre', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    'the', 'of', 'and', 'to', 'in', 'a', 'is', 'that', 'for', 'it', 'as', 'was', 'with', 'on', 'by', 'at', 'an', 'be', 'this', 'which', 'or', 'from', 'but', 'not', 'are', 'your', 'all', 'have', 'new', 'more', 'an', 'we', 'will', 'can', 'us', 'about', 'if', 'my', 'has', 'paper', 'analysis', 'access', 'acceso', 'ficha',
    'pdf', 'link', 'url', 'http', 'https', 'www', 'com', 'org', 'net',
    'introduction', 'introducción', 'abstract', 'resumen', 'conclusion', 'conclusión', 'result', 'resultado',
    'based', 'basado', 'using', 'usando', 'approach', 'enfoque', 'method', 'método', 'study', 'estudio'
]);

// Mapa de Conceptos Globales: Mapea palabras clave específicas a categorías amplias
const CONCEPT_MAP: Record<string, string[]> = {
    'programming': ['javascript', 'python', 'java', 'typescript', 'c++', 'code', 'script', 'react', 'angular', 'vue', 'node', 'backend', 'frontend', 'desarrollo', 'software', 'api', 'web'],
    'data_science': ['data', 'datos', 'machine', 'learning', 'ia', 'ai', 'neural', 'network', 'redes', 'neuronales', 'deep', 'model', 'modelo', 'algorithm', 'algoritmo', 'clustering', 'clasificación'],
    'medicine': ['anatomy', 'anatomía', 'medicine', 'medicina', 'health', 'salud', 'clinical', 'clínico', 'disease', 'enfermedad', 'virus', 'biología', 'biology', 'cell', 'célula', 'molecular'],
    'security': ['security', 'seguridad', 'cyber', 'ciber', 'hack', 'attack', 'ataque', 'vulnerability', 'vulnerabilidad', 'privacy', 'privacidad', 'crypto', 'cripto'],
    'finance': ['finance', 'finanzas', 'economy', 'economía', 'market', 'mercado', 'stock', 'bolsa', 'trade', 'trading', 'crypto', 'bitcoin', 'money', 'dinero'],
    'math': ['math', 'matemáticas', 'algebra', 'calculus', 'cálculo', 'geometry', 'geometría', 'statistics', 'estadística', 'probability', 'probabilidad', 'equation', 'ecuación']
};

/**
 * AUMENTO DE TEXTO CON CONCEPTOS
 * Inyecta conceptos generales basados en palabras clave encontradas
 */
const augmentTextWithConcepts = (text: string): string => {
    let augmentedText = text.toLowerCase();

    // Verificar cada categoría
    Object.entries(CONCEPT_MAP).forEach(([concept, keywords]) => {
        // Si el texto contiene alguna de las palabras clave...
        if (keywords.some(kw => augmentedText.includes(kw))) {
            // ...inyectar el concepto "padre" varias veces para darle peso en TF-IDF
            augmentedText += ` ${concept} ${concept} ${concept}`;
        }
    });

    return augmentedText;
};

/**
 * TOKENIZACIÓN
 * Convierte texto en un array de palabras clave limpias
 */
const tokenize = (text: string): string[] => {
    return text
        .toLowerCase()
        .replace(/[^\w\sñáéíóúü]/g, '') // Eliminar puntuación
        .split(/\s+/)
        .filter(word => word.length > 2 && !STOPWORDS.has(word));
};

/**
 * VECTORIZACIÓN TF-IDF (Simplificada & Aumentada)
 * Transforma documentos en vectores numéricos
 */
const createVectors = (papers: Paper[]) => {
    // 1. Crear Vocabulario Global
    const vocabulary = new Map<string, number>();
    let vocabIndex = 0;

    const tokenizedDocs = papers.map(p => {
        // Texto base
        const rawText = `${p.title} ${p.summary} ${p.prerequisites?.join(' ') || ''} ${p.whyRead || ''}`;
        // Texto aumentado con conceptos generales
        const enrichedText = augmentTextWithConcepts(rawText);

        const tokens = tokenize(enrichedText);

        tokens.forEach(t => {
            if (!vocabulary.has(t)) vocabulary.set(t, vocabIndex++);
        });
        return tokens;
    });

    // 2. Calcular TF-IDF y generar vectores
    const vectors: number[][] = tokenizedDocs.map(tokens => {
        const vector = new Array(vocabulary.size).fill(0);
        const termCounts = new Map<string, number>();

        // Term Frequency (TF)
        tokens.forEach(t => termCounts.set(t, (termCounts.get(t) || 0) + 1));

        termCounts.forEach((count, term) => {
            const index = vocabulary.get(term)!;
            // Inverse Document Frequency (IDF) - Log scale
            const docsWithTerm = tokenizedDocs.filter(d => d.includes(term)).length;
            const idf = Math.log(papers.length / (1 + docsWithTerm));

            vector[index] = count * idf;
        });

        // Normalización (L2) para Distancia Coseno
        const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
        return vector.map(val => (magnitude > 0 ? val / magnitude : 0));
    });

    return { vectors, vocabulary };
};

/**
 * SIMILITUD COSENO
 * Calcula qué tan parecidos son dos vectores (0 a 1)
 */
const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
    return vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
};

/**
 * ALGORITMO DE CLUSTERING JERÁRQUICO (HAC)
 * Agrupa papers similaridad recursiva
 */
export const smartClusterPapers = (papers: Paper[], minSimilarity = 0.25): Cluster[] => {
    if (papers.length === 0) return [];
    if (papers.length === 1) return [{ id: 'c1', name: 'General', papers, centroid: [] }];

    const { vectors, vocabulary } = createVectors(papers);

    // Inicialmente, cada paper es su propio cluster
    let clusters: any[] = papers.map((p, i) => ({
        papers: [p],
        vector: vectors[i], // Centroid inicial es el vector del paper
        id: Math.random().toString(36).substr(2, 9)
    }));

    let changed = true;

    // Iterar hasta que no haya clusters que unir
    while (changed && clusters.length > 1) {
        changed = false;
        let bestPair = [-1, -1];
        let maxSim = -1;

        // Buscar par más cercano
        for (let i = 0; i < clusters.length; i++) {
            for (let j = i + 1; j < clusters.length; j++) {
                const sim = cosineSimilarity(clusters[i].vector, clusters[j].vector);
                if (sim > maxSim) {
                    maxSim = sim;
                    bestPair = [i, j];
                }
            }
        }

        // Si la similaridad supera el umbral, fusionar
        if (maxSim >= minSimilarity) {
            const [i, j] = bestPair;

            // Fusionar docs
            const newPapers = [...clusters[i].papers, ...clusters[j].papers];

            // Recalcular centroide (promedio de vectores)
            // Se puede ponderar por tamaño del cluster, pero promedio simple funciona bien para mantener balance
            const newVector = clusters[i].vector.map((val: number, idx: number) =>
                (val * clusters[i].papers.length + clusters[j].vector[idx] * clusters[j].papers.length) / newPapers.length
            );

            // Crear nuevo cluster y remover los viejos
            const newCluster = {
                papers: newPapers,
                vector: newVector,
                id: Math.random().toString(36).substr(2, 9)
            };

            clusters.splice(j, 1); // Remover índice mayor primero
            clusters.splice(i, 1); // Remover índice menor
            clusters.push(newCluster);

            changed = true;
        }
    }

    // GENERAR NOMBRES DE ETIQUETAS (Smart Labeling)
    // Buscamos los tokens con mayor peso en el centroide del cluster
    const vocabArray = Array.from(vocabulary.entries()).sort((a, b) => a[1] - b[1]); // Ordenar por índice

    return clusters.map((c, i) => {
        // Top 3 palabras del centroide
        const topIndices = c.vector
            .map((val: number, idx: number) => ({ val, idx }))
            .sort((a: any, b: any) => b.val - a.val)
            .slice(0, 3);

        // Priorizar conceptos generales si están en el top
        let nameParts: string[] = [];
        const broadConcepts = Object.keys(CONCEPT_MAP);

        // Extraer palabras
        const topWords = topIndices.map((item: any) => vocabArray[item.idx][0]);

        // Ver si hay conceptos generales primero
        const concepts = topWords.filter(w => broadConcepts.includes(w));
        const others = topWords.filter(w => !broadConcepts.includes(w));

        // Construir nombre: Concepto (si hay) + Otra palabra relevante
        if (concepts.length > 0) {
            nameParts.push(concepts[0]);
            if (others.length > 0) nameParts.push(others[0]);
        } else {
            nameParts = others.slice(0, 2);
        }

        let name = nameParts.map((word: string) => {
            return word.charAt(0).toUpperCase() + word.slice(1);
        }).join(' & ');

        // Mapeo reverso para traducción si es necesario (simple)
        const TRANSLATIONS: Record<string, string> = {
            'Programming': 'Programación',
            'Data_science': 'Ciencia de Datos',
            'Medicine': 'Medicina',
            'Security': 'Seguridad',
            'Finance': 'Finanzas',
            'Math': 'Matemáticas'
        };

        if (TRANSLATIONS[name]) name = TRANSLATIONS[name];
        // Intentar traducir partes individuales
        name = name.split(' & ').map(part => TRANSLATIONS[part] || part).join(' & ');

        if (!name) name = "Varios";

        return {
            id: c.id,
            name: `Carpetas: ${name}`,
            papers: c.papers,
            centroid: c.vector
        };
    });
};
