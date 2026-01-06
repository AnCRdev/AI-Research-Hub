
# 🧠 Documentación Técnica: Algoritmo de Clustering Jerárquico (Smart Folders)

Este documento describe la matemática y la lógica detrás del sistema de "Carpetas Inteligentes" implementado en la aplicación.

## 1. El Problema
El usuario tiene una colección desordenada de papers (historial y favoritos) y necesita organizarlos automáticamente en temas sin configurar nada manualmente.

## 2. La Solución (Algoritmo IA)
Utilizamos un enfoque de **Aprendizaje No Supervisado (Unsupervised Learning)** llamado **HAC (Hierarchical Agglomerative Clustering)**. Este algoritmo no necesita categorías predefinidas; las "descubre" por sí mismo.

------------------------------------------------

## 3. Funcionamiento Paso a Paso

### Paso A: Tokenización & Limpieza (NLP)
Primero, transformamos el "texto crudo" del paper (Título + Resumen) en una lista limpia de tokens.
- **Input:** "Introduction to JavaScript Security..."
- **Proceso:** 
    1. Lowercasing (todo a minúsculas).
    2. Eliminación de stopwords (palabras vacías como "the", "en", "para", "is").
    3. Eliminación de caracteres especiales.
- **Output:** `['introduction', 'javascript', 'security', ...]`

### Paso B: Vectorización TF-IDF
Convertimos el texto en matemáticas. Usamos **TF-IDF (Term Frequency - Inverse Document Frequency)** para dar peso a las palabras.
- Si la palabra "JavaScript" aparece mucho en un paper (TF alto), es importante.
- Si la palabra "análisis" aparece en *todos* los papers (IDF bajo), pierde importancia porque no ayuda a distinguir.
- **Resultado:** Cada paper se convierte en un Vector Numérico de N dimensiones (donde N es el vocabulario total).

### Paso C: Matriz de Similitud (Coseno)
¿Cómo sabemos si dos papers están relacionados? Medimos el ángulo entre sus vectores.
- Fórmula: `Cos(A, B) = (A · B) / (||A|| * ||B||)`
- **1.0:** Son idénticos en tema.
- **0.0:** No tienen nada que ver.

### Paso D: Clustering Aglomerativo (HAC)
Aquí ocurre la magia de la agrupación:
1.  **Inicio:** Al principio, cada paper es su propia "carpeta" minúscula.
2.  **Iteración:** El algoritmo busca el par de carpetas más cercano (mayor similitud coseno).
3.  **Fusión:** Si la similitud supera el umbral (0.55), une esas dos carpetas en una sola y recalcula su "centroide" (el vector promedio).
4.  **Repetición:** Repite el proceso hasta que ya no haya nada lo suficientemente parecido para unir.

### Paso E: Etiquetado Automático (Labeling)
Finalmente, ¿cómo llamamos a la carpeta? 
- Analizamos el **Centroide** del clúster final.
- Extraemos los 2 tokens con mayor coeficiente TF-IDF en ese vector promedio.
- **Nombre:** "Javascript & Security".

------------------------------------------------

## 4. Por qué es mejor que la categorización fija
- **Dinámico:** Si mañana empiezas a investigar sobre "Biología Molecular", el sistema creará esa carpeta automáticamente sin que modifiques el código.
- **Orgánico:** Se adapta a TUS datos, no a una lista predefinida.

---
*Desarrollado para el módulo de AI Research Hub.*
