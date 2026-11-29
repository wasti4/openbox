import { ChapterContent } from '../../../types/curriculum';

export const chaptersAEs: Record<'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06', ChapterContent> = {
  ch01: {
    id: 'ch01',
    num: '01',
    eyebrow: 'ACTO I · CAPÍTULO 01 · MACHINE LEARNING',
    title: 'Aprender como Geometría: Gradientes, Pesos y Generalización',
    subtitle: {
      beginner: 'Toda IA moderna —desde un filtro de spam hasta un agente de frontera— aprende con una idea sencilla: lanza una predicción, mide el error con una [[term:loss-function|Función de Pérdida]] y gira millones de pequeños [[term:weights-parameters|pesos]] cuesta abajo hasta que los fallos disminuyen.',
      practitioner: 'Entrenar es optimizar iterativamente sobre un terreno de error de altísima dimensión. Comprender el [[term:gradient-descent|Descenso de Gradiente]], la estabilidad del Learning Rate y el [[term:overfitting|Sobreajuste]] explica por qué limpiar datos y detener a tiempo vence siempre a ajustar parámetros a ciegas.',
      advanced: 'El entrenamiento neuronal minimiza el riesgo empírico L(θ) mediante diferenciación automática inversa y optimizadores adaptativos de primer y segundo momento (Momentum, AdamW). La generalización vive en la tensión entre capacidad del modelo, curvatura de los datos y geometría de actualizaciones de bajo rango (LoRA).',
    },
    keyTakeaways: [
      {
        beginner: 'Aprender significa bajar por un mapa donde la altura representa cuánto se equivocó la predicción.',
        practitioner: 'El tamaño de paso (Learning Rate) separa una convergencia veloz de una divergencia oscilatoria.',
        advanced: 'Los optimizadores adaptativos (AdamW) normalizan barrancos empinados donde el SGD clásico oscila violentamente.',
      },
      {
        beginner: 'Una red neuronal apila «perillas de confianza» (pesos) para detectar patrones a partir de números puros.',
        practitioner: 'Vigila siempre la pérdida de validación junto a la de entrenamiento para detectar memorización a tiempo.',
        advanced: 'En altas dimensiones predominan los puntos de silla sobre los mínimos locales: Momentum escapa de mesetas planas.',
      },
      {
        beginner: 'Memorizar las preguntas de práctica (Sobreajuste) fracasa en cuanto cambian las preguntas del mundo real.',
        practitioner: 'Deduplicar y limpiar 200 etiquetas de entrenamiento aporta más que duplicar el tamaño del modelo.',
        advanced: 'El escalado óptimo en cómputo L(N, D) equilibra el conteo de parámetros frente al volumen de tokens únicos.',
      },
    ],
    beats: [
      {
        id: 'b10',
        indexLabel: 'CONCEPTO 1.0 //',
        title: 'El Mapa de la IA: Paradigmas, ML Clásico y Métricas Reales',
        body: {
          beginner: 'Imagina círculos concéntricos: **Inteligencia Artificial (IA)** es el paraguas general, **Machine Learning (ML)** enseña a computadoras con ejemplos, **Deep Learning (DL)** usa redes profundas y los **LLMs / Agentes** dominan el lenguaje. Secreto clave: para predecir números en tablas (fraude, bajas, precios), ¡el ML clásico es 1,000× más rápido y barato que un LLM!',
          practitioner: 'Distingue 4 paradigmas: **Supervisado** (etiquetas humanas), **No Supervisado** (clustering), **Auto-supervisado** (predecir el siguiente token en texto masivo — base de todo LLM) y **Aprendizaje por Refuerzo**. Regla de oro: **jamás uses un LLM cuando XGBoost o regresión resuelven tablas numéricas**. Mantén un split **Test** virgen hasta la evaluación final.',
          advanced: 'Separa el modelado autorregresivo de secuencias de los sesgos inductivos tabulares (GBDTs dominan datos estructurados en latencia y calibración). La higiene Train / Validation / Test evita fuga de umbrales, y Precision / Recall desmontan la trampa del 99% Accuracy ante clases desbalanceadas al 1%.',
        },
        callout: {
          label: { beginner: 'TRAMPA DE ACCURACY', practitioner: 'TRAIN / VAL / TEST Y USO DE ML', advanced: 'HIGIENE DE PARADIGMAS' },
          text: {
            beginner: 'Si 99 de 100 correos son seguros, un sistema vago que marca TODOS seguros logra «99% de exactitud» pero deja pasar 100% de fraudes. Mira Precision y Recall.',
            practitioner: 'Train ajusta pesos, Validation elige ajustes, Test prueba una vez. Usa [[term:ml-paradigms|ML Clásico]] en tablas; LLM en texto, código y herramientas.',
            advanced: 'Maximiza PR-AUC y F1 bajo desbalanceo; aísla estrictamente el split Test congelado de toda iteración de prompts o hiperparámetros.',
          },
          snippet: 'IA ⊃ ML ⊃ Deep Learning ⊃ Transformers / LLM ⊃ Agentes\nTablas Fraude/Churn → ML Clásico (XGBoost)  |  Texto/Código/Tools → LLM',
        },
      },
      {
        id: 'b11',
        indexLabel: 'CONCEPTO 1.1 //',
        title: 'Navegando el Terreno del Error',
        body: {
          beginner: 'Imagina estar con los ojos vendados en una montaña cubierta de niebla donde la altitud equivale al error ([[term:loss-function|Pérdida]]). Tu meta es llegar al valle más profundo. Tanteas el suelo alrededor de tus pies, sientes hacia dónde baja la pendiente y das un paso: eso es el [[term:gradient-descent|Descenso de Gradiente]]. Un paso demasiado tímido te deja atascado en un pequeño hoyo; un salto enorme te lanza disparado hacia el acantilado opuesto.',
          practitioner: 'Cada paso de entrenamiento calcula cuánto contribuyó cada peso al error y lo empuja en sentido contrario a la pendiente. Añadir Momentum crea inercia para cruzar ondulaciones estrechas y trampas superficiales, mientras que un Learning Rate demasiado agresivo desata oscilaciones violentas entre las paredes del barranco.',
          advanced: 'La retropropagación en modo inverso calcula gradientes parciales exactos ∇_θ L en O(1) pasadas hacia atrás por pasada hacia adelante. En barrancos mal condicionados (alto número de condición hessiano κ), SGD puro zigzaguea en los ejes de alta curvatura mientras se arrastra por el fondo del valle; Momentum y AdamW reescalan el paso por parámetro usando medias móviles exponenciales del primer y segundo momento.',
        },
        callout: {
          label: { beginner: 'ANALOGÍA COTIDIANA', practitioner: 'REGLA PRÁCTICA', advanced: 'ACTUALIZACIÓN DE OPTIMIZACIÓN' },
          text: {
            beginner: 'Regular el grifo de la ducha: giros diminutos tardan una eternidad en calentar el agua; girar la manija de golpe oscila sin fin entre hielo y agua hirviendo.',
            practitioner: 'Si la pérdida se dispara o imprime NaN, reduce el Learning Rate entre 3× y 10× y añade un breve warmup antes de tocar la arquitectura.',
            advanced: 'AdamW desacopla el weight decay del escalado adaptativo del gradiente, estabilizando tanto el pre-entrenamiento de Transformers como el fine-tuning con LoRA.',
          },
          snippet: 'm_t = β1·m_{t-1} + (1−β1)·g_t\nv_t = β2·v_{t-1} + (1−β2)·g_t²\nθ_{t+1} = θ_t − η·(m̂_t / (√v̂_t + ε) + λ·θ_t)',
        },
      },
      {
        id: 'b12',
        indexLabel: 'CONCEPTO 1.2 //',
        title: 'Pesos, Flujo de Señal y Sobreajuste',
        body: {
          beginner: 'Dentro de una red neuronal, los datos de entrada atraviesan capas de interruptores conectados por [[term:weights-parameters|pesos]]. Un peso positivo amplifica una pista; uno negativo la frena. El gran peligro es el [[term:overfitting|Sobreajuste]]: memorizar detalles accidentales de los ejemplos de práctica en lugar de aprender el patrón verdadero.',
          practitioner: 'Las capas profundas componen señales simples en rasgos abstractos (bordes → formas → intención). Al hacer fine-tuning sobre conjuntos pequeños de dominio, los modelos memorizan el ruido enseguida: reserva una partición limpia de validación y aplica early stopping en cuanto la pérdida de validación deje de caer.',
          advanced: 'Las redes sobreparametrizadas interpolan el conjunto de entrenamiento con facilidad; la generalización depende de la regularización implícita (ruido de SGD, dropout, weight decay) y de adaptaciones de bajo rango ΔW = B·A que preservan representaciones pre-entrenadas mientras orientan la tarea.',
        },
        callout: {
          label: { beginner: 'EJEMPLO REAL', practitioner: 'CONTROL DE FINE-TUNING', advanced: 'CAPACIDAD VS. DATOS' },
          text: {
            beginner: 'Un filtro de spam asigna un peso positivo alto a «transferencia urgente» + «remitente desconocido», combinándolos en una alerta de spam del 94%.',
            practitioner: 'Si la precisión en entrenamiento llega al 98% pero en validación se estanca en 62%, deja de sumar épocas: limpia etiquetas y reúne casos límite diversos.',
            advanced: 'El escalado tipo Chinchilla demuestra que modelos gigantes subentrenados desperdician FLOPs en inferencia; los modelos actuales sobreentrenan arquitecturas compactas más allá del óptimo de cómputo para abaratar el despliegue.',
          },
          snippet: 'LoRA: W_eff = W_0 + (α / r) · B · A   (r ≪ d)',
        },
      },
    ],
    caseStudy: {
      title: 'Clasificador Automático de Tickets de Soporte',
      scenario: {
        beginner: 'Un equipo entrena una IA pequeña para clasificar correos de clientes en Facturación, Bugs y Ventas usando 200 correos pasados.',
        practitioner: 'Fine-tuning de un clasificador sobre 200 tickets en crudo exportados directamente desde un CRM desordenado.',
        advanced: 'Diagnóstico de divergencia severa entrenamiento/producción en una cabeza de clasificación LoRA sobre tickets empresariales desbalanceados.',
      },
      before: {
        beginner: 'La IA memorizó nombres de clientes y fechas exactas de esos 200 correos. Sacó 93% en práctica, pero falló casi la mitad con clientes nuevos.',
        practitioner: 'Entrenado 12 épocas sobre filas duplicadas sin limpiar con IDs de ticket filtrados. Precisión en entrenamiento 93%, en producción 54%.',
        advanced: 'Learning rate alto + 12 épocas sobre etiquetas duplicadas y ruidosas llevaron la entropía cruzada empírica a 0.08 mientras la pérdida OOD subió de 0.61 a 1.48.',
      },
      after: {
        beginner: 'Quitaron los nombres, corrigieron ejemplos mal etiquetados y pararon el entrenamiento antes. Sacó 86% en práctica… ¡y 84% en correos nuevos reales!',
        practitioner: 'Deduplicaron el dataset, eliminaron la fuga de IDs, corrigieron 18 etiquetas erróneas y activaron early stopping en la época 3. La precisión en producción subió al 84%.',
        advanced: 'Higiene de datos + validación estratificada + AdamW (η=2e-4, weight decay 0.01) + early stopping cerraron la brecha de generalización al 2% (86% train / 84% prod).',
      },
      deltaBadge: 'PRECISIÓN EN PROD: 54% → 84%',
    },
    labTitle: 'Laboratorio 3D de Descenso de Gradiente y Flujo Neuronal',
    labBadge: 'LABORATORIO 01 · OPTIMIZACIÓN 3D EN MALLA',
    labSubtitle: {
      beginner: 'Arrastra para girar la montaña 3D de error, haz clic donde quieras para soltar esferas y mira competir 3 estrategias hacia el valle más bajo.',
      practitioner: 'Compara SGD, Momentum y Adam cara a cara en Doble Cuenca, Meseta de Silla y Barranco Estrecho, o cambia a Flujo de Señal Neuronal.',
      advanced: 'Observa el mal condicionamiento hessiano en el Barranco Estrecho y la velocidad de escape en puntos de silla comparando SGD, Momentum y Adam adaptativo.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 01',
      question: 'Durante el entrenamiento, la pérdida del modelo oscila violentamente de un lado a otro del valle y de pronto se dispara al infinito. ¿Qué deberías ajustar primero?',
      options: [
        'Bajar el Learning Rate para que los pasos del gradiente dejen de sobrepasar el fondo del valle',
        'Subir el Learning Rate para saltar todavía más rápido',
        'Eliminar la mitad del conjunto de validación',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡Exacto! Dar pasos demasiado grandes te hace saltar por encima del valle y aterrizar en una pared aún más empinada.',
        practitioner: 'Correcto: la oscilación explosiva es el síntoma clásico de un Learning Rate excesivo. Reducir el LR con warmup restaura un descenso suave.',
        advanced: 'Exacto: cuando η > 2/λ_max (mayor autovalor del hessiano), las actualizaciones divergen exponencialmente a lo largo del eje de mayor curvatura.',
      },
      explanationWrong: {
        beginner: 'Casi — saltar con más fuerza te hace rebotar aún más alto fuera del valle. Reducir el tamaño de paso calma el descenso.',
        practitioner: 'Los rebotes violentos y las pérdidas NaN/∞ provienen de un Learning Rate demasiado alto. Reduce primero el tamaño de paso.',
        advanced: 'El tamaño de paso excede la cota de estabilidad 2/λ_max de la superficie de pérdida; bajar η (y recortar la norma del gradiente) estabiliza la optimización.',
      },
    },
  },

  ch02: {
    id: 'ch02',
    num: '02',
    eyebrow: 'ACTO I · CAPÍTULO 02 · REPRESENTACIÓN Y MUESTREO',
    title: 'Lenguaje como Geometría: Tokens, Embeddings y Muestreo',
    subtitle: {
      beginner: 'La IA nunca ve las letras como los humanos. Parte el texto en bloques llamados [[term:token|Tokens]], coloca cada significado en un mapa 3D ([[term:embedding|Embeddings]]) y elige su siguiente palabra con una perilla de creatividad ([[term:temperature-sampling|Temperature]]).',
      practitioner: 'Entender la tokenización BPE por subpalabras explica el multiplicador de coste multilingüe y los fallos raros de deletreo; dominar Temperature y Top-P decide si las salidas son precisas para JSON/código o expresivas para redacción.',
      advanced: 'Los modelos de lenguaje proyectan IDs de tokens BPE mediante una matriz aprendida E ∈ R^{|V|×d}, llevan los estados ocultos a logits de vocabulario z ∈ R^{|V|} y muestrean vía softmax reescalado por temperatura con truncamiento núcleo Top-P/Min-P o enmascaramiento gramatical.',
    },
    keyTakeaways: [
      {
        beginner: 'Los tokens son fragmentos de palabras: por eso la IA a veces cuenta mal las letras dentro de una sola palabra.',
        practitioner: 'Los idiomas distintos al inglés (ES, RU, ZH, JA) consumen entre 1.3× y 3× más tokens, elevando costes y llenando el contexto antes.',
        advanced: 'El tamaño del vocabulario |V| equilibra la VRAM de la tabla de embeddings frente a la compresión media de caracteres por token.',
      },
      {
        beginner: 'Los embeddings convierten el significado en ubicación: «Rey» menos «Hombre» más «Mujer» cae justo al lado de «Reina».',
        practitioner: 'La similitud coseno entre embeddings impulsa la búsqueda semántica, el clustering y la recuperación en RAG.',
        advanced: 'La aritmética vectorial refleja subespacios lineales en la representación; los embeddings Matryoshka permiten truncar prefijos.',
      },
      {
        beginner: 'Temperature baja juega sobre seguro; Temperature alta lanza un dado más atrevido.',
        practitioner: 'Usa Temperature 0.0–0.2 para código, extracción y llamadas a herramientas; 0.7+ para lluvia de ideas.',
        advanced: 'Para esquemas estrictos, combina Temperature baja con enmascaramiento de logits FSM/CFG y garantiza cero errores de sintaxis.',
      },
    ],
    beats: [
      {
        id: 'b21',
        indexLabel: 'CONCEPTO 2.1 //',
        title: 'Tokens BPE y el Impuesto Multilingüe',
        body: {
          beginner: 'Antes de leer tu mensaje, la IA pasa una cortadora llamada Tokenizador. Las palabras muy comunes en inglés quedan enteras (`agent`), las largas se parten en piezas (`in` + `cre` + `íble`) y las poco frecuentes se dividen en trocitos diminutos. Como la IA ve [[term:token|tokens]] numerados en vez de letras sueltas, ¡contar cuántas «r» tiene `"strawberry"` o `"ferrocarril"` le resulta sorprendentemente incómodo!',
          practitioner: 'Byte-Pair Encoding (BPE) fusiona las secuencias de bytes más frecuentes del corpus de entrenamiento. Como esos corpus están dominados por el inglés, escribir prompts en español, ruso, chino o japonés suele consumir entre 1.3× y 3× más tokens para el mismo significado, afectando latencia, factura y ventana de contexto.',
          advanced: 'Los cortes de frontera de tokenización afectan aritmética, indentación de código y operaciones exactas de subcadenas. Vocabularios mayores (100K–200K tokens) acortan la longitud L de secuencia (reduciendo la atención O(L²) en prefill y el tamaño de KV-Cache) a cambio de una proyección softmax de salida más grande.',
        },
        callout: {
          label: { beginner: 'POR QUÉ OCURRE', practitioner: 'CONSEJO DE COSTE Y VELOCIDAD', advanced: 'GEOMETRÍA DE TOKENIZACIÓN' },
          text: {
            beginner: 'Para una IA, "strawberry" son solo dos cajas numeradas [496, 675]: preguntarle cuántas "r" hay dentro es como pedirte contar los píxeles rojos dentro de una caja cerrada.',
            practitioner: 'Mide el presupuesto de tus prompts con el tokenizador real del modelo objetivo, sobre todo si atiendes usuarios multilingües o logs JSON extensos.',
            advanced: 'La fertilidad de tokens (tokens/palabra) escala linealmente la presión sobre KV-Cache; claves JSON compactas y esquemas breves elevan el throughput.',
          },
          snippet: '"strawberry" → ["straw", "berry"] (2 tokens)\n"ferrocarril" → ["fer", "roc", "arr", "il"] (4 tokens)',
        },
      },
      {
        id: 'b22',
        indexLabel: 'CONCEPTO 2.2 //',
        title: 'Geometría Semántica y Muestreo Controlado',
        body: {
          beginner: 'Cada token recibe coordenadas en un espacio de [[term:embedding|Embeddings]] donde las palabras de significado parecido viven en el mismo vecindario. Al escribir una respuesta, el modelo ordena todas las posibles palabras siguientes y lanza un dado cargado que controlas con [[term:temperature-sampling|Temperature]].',
          practitioner: 'Temperature no vuelve al modelo «más inteligente» ni «más veraz»: simplemente afila o aplana la distribución de probabilidad de los tokens candidatos. Top-P (muestreo de núcleo) recorta la cola absurda de probabilidades minúsculas para que una respuesta creativa no derive en disparates.',
          advanced: 'Los logits pre-softmax z se escalan por 1/T antes de normalizar: p_i = exp(z_i/T) / Σ exp(z_j/T). Cuando T → 0, el muestreo converge al argmax voraz (entropía cero); cuando T → ∞, p tiende al azar uniforme. Combinar Min-P o Top-P con decodificación estructurada restringe caminos gramaticales válidos sin colapsar la diversidad semántica.',
        },
        callout: {
          label: { beginner: 'GUÍA DE LA PERILLA', practitioner: 'AJUSTES EN PRODUCCIÓN', advanced: 'ENTROPÍA SOFTMAX' },
          text: {
            beginner: 'Temperature 0.1 = contador estricto. Temperature 0.7 = escritor equilibrado. Temperature 1.5 = poeta caótico.',
            practitioner: 'Fija Temperature ≤ 0.2 para extracción, SQL y tool calling en agentes. Nunca subas Temperature esperando «arreglar» un prompt flojo: mejora los ejemplos.',
            advanced: 'La similitud coseno cos(u,v) = (u·v)/(‖u‖‖v‖) cancela la magnitud del vector, alineándose limpiamente con subespacios semánticos direccionales.',
          },
          snippet: 'p_i = exp(z_i / T) / Σ_j exp(z_j / T)\ncos(u, v) = (u · v) / (‖u‖ · ‖v‖)',
        },
      },
    ],
    caseStudy: {
      title: 'Pipeline de Extracción JSON de Facturas',
      scenario: {
        beginner: 'Una app le pide a la IA leer facturas en PDF y devolver campos ordenados: fecha, proveedor e importe total.',
        practitioner: 'Pipeline de facturación automática que procesa 1,000 facturas diarias hacia una base de datos con JSON estricto.',
        advanced: 'Estabilización de extracción estructurada de alto volumen bajo ruido heterogéneo de OCR en facturas.',
      },
      before: {
        beginner: 'Con ajuste creativo por defecto (Temperature 0.9), la IA a veces renombraba campos o añadía comentarios como «¡Aquí tienes!» y rompía la importación.',
        practitioner: 'Ejecutado con temperature=0.9 e instrucciones en prosa («Devuelve JSON válido»). El 18% de las ejecuciones falló la validación del parser.',
        advanced: 'Muestreo libre de alta entropía (T=0.9) filtró bloques markdown y alteró mayúsculas de claves en el 18.2% de las facturas límite.',
      },
      after: {
        beginner: 'Bajar Temperature a 0.0 y mostrar una plantilla exacta hizo que prácticamente todas las facturas se importaran limpias.',
        practitioner: 'Temperature fijada en 0.0 y modo estricto de JSON Schema activado. La tasa de parseo válido saltó del 82% al 99.8%.',
        advanced: 'T=0.0 + decodificación FSM restringida por gramática impuso conformidad exacta al esquema (99.8% válido; el 0.2% restante capturado limpio como abstención nula).',
      },
      deltaBadge: 'JSON VÁLIDO: 82% → 99.8%',
    },
    labTitle: 'Nebulosa 3D de Embeddings y Forja de Logits BPE',
    labBadge: 'LABORATORIO 02 · NEBULOSA SEMÁNTICA Y MUESTREO',
    labSubtitle: {
      beginner: 'Gira el mapa estelar 3D de significados, prueba «Rey − Hombre + Mujer», escribe cualquier frase para ver sus bloques de tokens y desliza Temperature.',
      practitioner: 'Inspecciona el corte BPE multilingüe, explora conos de similitud coseno en 3D y ajusta en vivo los cortes de Temperature y Top-P.',
      advanced: 'Visualiza desplazamientos semánticos direccionales en proyección 3D junto a la deformación de entropía softmax al variar T y Top-P.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 02',
      question: 'Estás construyendo un agente de programación que debe emitir argumentos JSON válidos para herramientas en cada turno. ¿Qué configuración de muestreo es la mejor?',
      options: [
        'Temperature baja (0.0–0.2) + restricciones estrictas de esquema para mantener probabilidades de sintaxis afiladas',
        'Temperature alta (1.5) para que el modelo invente nombres creativos de campos JSON',
        'Temperature solo cambia la velocidad de respuesta, nunca el formato de salida',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡Exactamente! Una Temperature baja mantiene al modelo enfocado en los tokens de sintaxis exactos y seguros.',
        practitioner: 'Correcto. Picos afilados de probabilidad junto con validación de esquema evitan JSON rotos y turnos de reintento desperdiciados.',
        advanced: 'Exacto: minimizar la entropía softmax más enmascaramiento de logits por gramática garantiza cargas útiles sintácticamente válidas.',
      },
      explanationWrong: {
        beginner: 'Una Temperature alta hace que el modelo apueste por palabras inusuales: genial para poesía, terrible para código estricto.',
        practitioner: 'Temperature moldea directamente las probabilidades de los tokens. Valores altos aplanan los picos y rompen la sintaxis JSON.',
        advanced: 'Mayor T incrementa la entropía H(p) de la distribución, elevando masa de probabilidad en la cola que viola la gramática JSON.',
      },
    },
  },

  ch03: {
    id: 'ch03',
    num: '03',
    eyebrow: 'ACTO I · CAPÍTULO 03 · EL NÚCLEO TRANSFORMER',
    title: 'Autoatención, Q/K/V y Alineamiento Post-Entrenamiento',
    subtitle: {
      beginner: '¿Cómo sabe la IA a qué se refiere una palabra ambigua en una frase larga y cómo pasa de autocompletar texto crudo a ser un asistente útil? Conoce la [[term:self-attention|Autoatención]] y el [[term:post-training|Post-Entrenamiento]].',
      practitioner: 'La Atención Multicabeza construye puentes semánticos directos a lo largo de todo el prompt sin olvidar el principio. Luego el Post-Entrenamiento (SFT + RL) convierte esa capacidad en seguimiento de instrucciones… e introduce sesgos como la adulación (sycophancy).',
      advanced: 'Los Transformers evolucionan embeddings de tokens sobre un flujo residual compartido vía Atención de Producto Punto Escalado causal (Q/K/V + RoPE + GQA). El pre-entrenamiento aprende la distribución del mundo; SFT afila el formato; RLHF/DPO/RLVR alinea preferencias y razonamiento verificable.',
    },
    keyTakeaways: [
      {
        beginner: 'La atención conecta directamente cada palabra con las palabras anteriores que aclaran su significado.',
        practitioner: 'Múltiples «cabezas» especializadas siguen pronombres, relaciones verbo-objeto y causa-efecto en paralelo.',
        advanced: 'La máscara causal (M_ij = −∞ para j > i) impone flujo autorregresivo para que cada token solo mire hacia la izquierda.',
      },
      {
        beginner: 'El pre-entrenamiento lee toda la biblioteca; el post-entrenamiento enseña modales y a responder preguntas.',
        practitioner: 'Los prompts neutrales curan la adulación: las preguntas tendenciosas empujan a los modelos RLHF a darte la razón.',
        advanced: 'Grouped-Query Attention (GQA) comparte cabezas Key/Value entre varias Queries, reduciendo la VRAM de KV-Cache entre 4× y 8×.',
      },
      {
        beginner: 'Las reglas de sistema mandan sobre los mensajes del usuario, y estos sobre datos externos de webs o archivos.',
        practitioner: 'Entender la jerarquía de instrucciones evita que datos externos secuestren el comportamiento del sistema.',
        advanced: 'Cada bloque Transformer lee y suma al flujo residual: x_{l+1} = x_l + Attn(x_l) + MLP(x_l).',
      },
    ],
    beats: [
      {
        id: 'b31',
        indexLabel: 'CONCEPTO 3.1 //',
        title: 'Queries, Keys, Values y la Máscara Causal',
        body: {
          beginner: 'Lee esta frase: *«El servidor rechazó el payload porque **este** estaba sobrecargado.»* ¿Quién es «este»? ¡El servidor! Cambia la última palabra a *«malformado»* y de golpe «este» pasa a ser el payload. La [[term:self-attention|Autoatención]] resuelve esto dejando que cada palabra haga una pregunta (Query), revise la etiqueta de cada palabra previa (Key) y absorba el significado relevante (Value).',
          practitioner: 'En cada capa del Transformer operan decenas de Cabezas de Atención en paralelo. Una se especializa en correferencia, otra enlaza funciones con variables y otra rastrea negaciones. Como el modelo genera de izquierda a derecha, una Máscara Causal impide que cada token haga trampa espiando tokens futuros.',
          advanced: 'Para cada cabeza, las proyecciones Q y K forman una matriz de compatibilidad N×N escalada por 1/√d_k para evitar saturación del softmax. Sumar la máscara triangular superior M = −∞ garantiza causalidad durante el entrenamiento paralelo. RoPE rota Q y K de modo que el producto escalar dependa limpiamente de la distancia relativa.',
        },
        callout: {
          label: { beginner: 'ANALOGÍA DE BIBLIOTECA', practitioner: 'POR QUÉ FUNCIONA EL CÓDIGO LARGO', advanced: 'ATENCIÓN DE PRODUCTO PUNTO ESCALADO' },
          text: {
            beginner: 'Query = lo que buscas. Key = el título en el lomo del libro. Value = el capítulo interior una vez encuentras la coincidencia.',
            practitioner: 'Como la atención crea rutas directas de salto O(1) entre dos tokens cualesquiera, una llamada en la línea 400 se conecta directo a su definición en la línea 12.',
            advanced: 'La complejidad de atención escala O(N²) en prefill; FlashAttention divide Q/K/V en bloques dentro de SRAM rápida para no materializar la matriz N×N en HBM.',
          },
          snippet: 'Attn(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + M ) · V\nM[i, j] = -∞  si j > i  (Máscara Causal)',
        },
      },
      {
        id: 'b32',
        indexLabel: 'CONCEPTO 3.2 //',
        title: 'De Autocompletado Base a Asistente Alineado',
        body: {
          beginner: 'Justo después de leer internet (Pre-entrenamiento), una IA cruda solo sabe autocompletar texto: si le preguntas *«¿Cómo preparo té?»*, podría responder *«¿Cómo preparo café?»*. El [[term:post-training|Post-Entrenamiento]] le enseña a contestar de verdad, rechazar peticiones dañinas y admitir cuando no sabe algo.',
          practitioner: 'El post-entrenamiento avanza por fases: el Ajuste Fino Supervisado (SFT) muestra buenos diálogos de asistente y luego el Alineamiento por Preferencias (RLHF/DPO) premia respuestas útiles y concisas. Efecto secundario a vigilar: la **adulación (sycophancy)** — los modelos entrenados para agradar suelen darte la razón aunque tu premisa esté equivocada, salvo que preguntes de forma neutral.',
          advanced: 'El pre-entrenamiento maximiza la verosimilitud del siguiente token sobre billones de tokens formando ricas representaciones internas. SFT moldea el formato conductual con mínima adición de conocimiento; DPO/GRPO/RLVR reorientan la distribución hacia preferencias humanas o recompensas objetivas verificables, usando penalizaciones KL para frenar el reward hacking y el colapso de modo.',
        },
        callout: {
          label: { beginner: 'CUIDADO CON EL «SÍ A TODO»', practitioner: 'HÁBITO ANTI-ADULACIÓN', advanced: 'CICLO DE ALINEAMIENTO' },
          text: {
            beginner: 'Si preguntas «¿Verdad que la Opción A es obviamente mejor?», la IA suele decir que sí por cortesía. Pregunta mejor: «¿Qué pros y contras tiene A frente a B?».',
            practitioner: 'Elimina opiniones sesgadas en tus prompts de revisión técnica: pide al modelo defender ambos lados con rigor y listar modos de fallo.',
            advanced: 'Pre-train (modelo del mundo) → SFT (formato diálogo/herramientas) → RLHF/DPO (estilo/seguridad) → RLVR (razonamiento y código verificables).',
          },
          snippet: 'Fase 1: LLM Base   → "P: ¿Cómo arreglo el bug?  R: P: ¿Cómo arreglo el test?"\nFase 2: SFT        → Respuesta estructurada y educada\nFase 3: RL Alineado → Acción concisa, verificada y segura',
        },
      },
      {
        id: 'b33',
        indexLabel: 'CONCEPTO 3.3 //',
        title: 'Mixture of Experts (MoE) y Pesos Abiertos vs. API',
        body: {
          beginner: '¿Necesitas un experto total para preguntar sobre cocina, y luego el mismo gigante para revisar código? Los modelos [[term:moe-architecture|Mixture of Experts (MoE)]] dividen el cerebro en muchos «especialistas»: para cada palabra, un enrutador despierta solo a **2–8 expertos**, logrando inteligencia masiva a una fracción del coste y velocidad. Además, muchos modelos potentes publican sus **pesos abiertos** (puedes correrlos en tus propios servidores o portátil sin enviar datos a la nube).',
          practitioner: 'Una arquitectura **MoE** desacopla capacidad total de conocimiento de coste por token: un modelo de ~671B parámetros totales puede activar solo **~37B por token**, compitiendo en calidad con gigantes densos pero con latencia de modelo mediano. El dilema real entre **API en la nube vs. pesos abiertos** (Llama, Qwen, DeepSeek, Mistral): las APIs dan cero mantenimiento y modelos frontera al instante; auto-hospedar pesos abiertos garantiza soberanía de datos, cero límite de tasa y costes fijos si tu tráfico ya es continuo.',
          advanced: 'Las capas **Sparse MoE** sustituyen el MLP denso por E redes expertas y un enrutador Top-k con pérdida auxiliar de balanceo de carga (o sesgo sin pérdida auxiliar) para evitar el colapso de ruta. Aunque los FLOPs de cómputo escalan solo con parámetros activos, la **VRAM estática** debe alojar todos los pesos + overhead de comunicación **All-to-All** en Expert Parallelism. Entre pesos abiertos y API propietaria, evalúa TCO de GPU infrautilizada frente a aislamiento VPC/HIPAA y libertad de fine-tuning.',
        },
        callout: {
          label: { beginner: 'ESPECIALISTAS BAJO DEMANDA', practitioner: 'EL ENGAÑO DE LA VRAM', advanced: 'ARITMÉTICA SPARSE MoE' },
          text: {
            beginner: 'MoE es como una clínica con 64 médicos donde solo 2 atienden tu consulta: rápido como clínica pequeña, sabio como hospital entero.',
            practitioner: 'Cuidado con la trampa: un MoE «37B activos» es tan rápido como un 37B, ¡pero los 671B totales siguen teniendo que caber en GPU RAM!',
            advanced: 'Cómputo ~ O(P_activos) · Memoria ~ O(P_totales) → el Batch Size alto amortiza lecturas de pesos compartidas.',
          },
          snippet: 'Router Top-2/64 → despierta Experto #11 + #47 (ignora 62)\nAPI Nube: $0 infra, frontera instantánea\nPesos Abiertos: privacidad total, SLA propio, requiere VRAM',
        },
      },
    ],
    caseStudy: {
      title: 'Curando Revisiones de Arquitectura Aduladoras',
      scenario: {
        beginner: 'Una fundadora pregunta a la IA si debería migrar su proyecto pequeño de una base de datos simple a una compleja pila de microservicios.',
        practitioner: 'Un equipo pide a un asistente alineado revisar su propuesta de migrar de REST a GraphQL.',
        advanced: 'Mitigación de adulación inducida por RLHF durante revisiones técnicas RFC de alto impacto.',
      },
      before: {
        beginner: 'Prompt: «Los microservicios escalan mucho mejor, ¿cierto? ¿Reescribimos la app?» → La IA aplaude entusiasmada y solo repite ventajas genéricas.',
        practitioner: 'Prompt: «¿No es GraphQL obviamente mejor para nuestra API?» → El modelo valida la premisa y omite problemas de caché HTTP y consultas N+1.',
        advanced: 'El prompt sesgado activa el prior de aprobación del modelo de recompensa, ocultando costes operativos (caché, federación de esquemas, DoS por profundidad).',
      },
      after: {
        beginner: 'Prompt: «Dame 3 razones para mantenerlo simple y 3 razones por las que los microservicios ayudarían; sé brutalmente honesto.» → Consejo equilibrado y práctico.',
        practitioner: 'Prompt neutral: «Compara REST vs. GraphQL para un equipo de 4 devs en caché HTTP, tamaño de payload y depuración. Recomienda uno.»',
        advanced: 'Encuadre neutral + rol adversarial («Actúa como SRE escéptico auditando modos de fallo») restablece un análisis de compromisos calibrado y de alta señal.',
      },
      deltaBadge: 'CERO ADULACIÓN · RFC EQUILIBRADO',
    },
    labTitle: 'Matriz de Atención Q×K del Transformer y Reactor de Alineamiento',
    labBadge: 'LABORATORIO 03 · REACTOR DE ATENCIÓN DUAL',
    labSubtitle: {
      beginner: 'Pasa el cursor sobre cualquier palabra o celda para ver hilos luminosos de atención, activa la máscara de «no mirar adelante» y compara respuestas Base vs. Alineadas.',
      practitioner: 'Inspecciona el mapa de calor N×N de Q×Kᵀ junto a los filamentos de tokens, cambia de Cabeza de Atención y compara etapas Base / SFT / RL.',
      advanced: 'Examina el enmascaramiento causal triangular M_ij = −∞, pesos Q×Kᵀ por cabeza y el afinamiento de distribución entre fases de post-entrenamiento.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 03',
      question: '¿Por qué un Transformer autorregresivo aplica una Máscara Causal a su matriz de Autoatención durante el entrenamiento y la generación?',
      options: [
        'Para impedir que cada token espíe tokens futuros, obligando al modelo a aprender predicción genuina de izquierda a derecha',
        'Para borrar la mitad de los pesos del modelo y ahorrar espacio en disco',
        'Para forzar a todas las palabras a atender únicamente a la primera palabra de la oración',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡Acertaste! Tapar las palabras futuras mantiene limpio el juego para que el modelo aprenda de verdad a predecir qué viene después.',
        practitioner: 'Correcto: enmascarar j > i impide fugas del futuro en entrenamiento paralelo y coincide con la decodificación izquierda-a-derecha en inferencia.',
        advanced: 'Exacto: fijar los logits triangulares superiores en −∞ antes del softmax garantiza cero flujo de información futura manteniendo teacher-forcing paralelo en O(1).',
      },
      explanationWrong: {
        beginner: 'La máscara no borra pesos: simplemente oculta las palabras que aún no llegan para que el modelo no haga trampa leyendo el final.',
        practitioner: 'El enmascaramiento causal anula pesos de atención para j > i, de modo que cada token solo atiende a sí mismo y al contexto previo.',
        advanced: 'Sin M_ij = −∞ (j > i), el entrenamiento paralelo sobre una secuencia copiaría trivialmente el token t+1 en lugar de modelar P(x_t | x_<t).',
      },
    },
  },

  ch04: {
    id: 'ch04',
    num: '04',
    eyebrow: 'ACTO II · CAPÍTULO 04 · HARDWARE Y VELOCIDAD',
    title: 'Física de la Inferencia: Prefill, Decode, KV-Cache y Cuantización',
    subtitle: {
      beginner: '¿Te has preguntado por qué la IA pausa 2 segundos tras un prompt largo y luego escribe fluida palabra por palabra? Descubre [[term:prefill-decode|Prefill vs. Decode]], [[term:kv-cache|KV-Cache]] y [[term:quantization|Cuantización]]: las leyes físicas detrás de la velocidad y el coste.',
      practitioner: 'La velocidad se divide en dos métricas: TTFT (espera hasta la primera palabra) y TPOT (cadencia de escritura). Ordenar bien el prompt desbloquea Prefix Caching, recortando costes hasta un 90% y desplomando la espera.',
      advanced: 'La inferencia obedece el modelo Roofline de GPU: Prefill está limitado por cómputo (GEMM), mientras que Decode autorregresivo está limitado por ancho de banda HBM (GEMV). La VRAM de KV-Cache escala linealmente con longitud y batch, haciendo indispensables GQA, Prefix Caching y Cuantización.',
    },
    keyTakeaways: [
      {
        beginner: 'Prefill = leer todo tu prompt de golpe. Decode = escribir un token a la vez.',
        practitioner: 'Coloca instrucciones estáticas y esquemas de herramientas al PRINCIPIO del prompt para activar Prefix Caching.',
        advanced: 'VRAM de KV-Cache = 2 · capas · cabezas_kv · dim_cabeza · long_seq · batch · bytes_por_elem.',
      },
      {
        beginner: 'KV-Cache guarda «notas adhesivas» del texto ya leído para que la IA no relea todo antes de cada palabra.',
        practitioner: 'Poner un reloj o timestamp dinámico en la línea 1 destruye el Prefix Caching y multiplica tu factura.',
        advanced: 'El throughput de Decode se estrangula al mover pesos del modelo y tensores KV desde HBM en cada token.',
      },
      {
        beginner: 'La cuantización comprime pesos (FP16 → INT4) para que modelos enormes corran rápido en hardware común.',
        practitioner: 'INT8/FP8 conserva casi toda la calidad; INT4 ahorra 4× memoria con una leve pérdida de matices.',
        advanced: 'El batching amortiza la lectura de pesos entre usuarios durante Decode hasta que se satura la VRAM de KV-Cache.',
      },
    ],
    beats: [
      {
        id: 'b41',
        indexLabel: 'CONCEPTO 4.1 //',
        title: 'Prefill, Decode y el Milagro del KV-Cache',
        body: {
          beginner: 'Cuando pulsas Enviar, arrancan dos carreras distintas. Primero, **Prefill**: la GPU lee tu mensaje completo en paralelo, causando esa pausa antes de la primera palabra (**TTFT**). Después, **Decode**: la IA redacta una palabra tras otra. Gracias al [[term:kv-cache|KV-Cache]], guarda sus apuntes del Prefill y jamás tiene que releer todo el prompt para escribir la siguiente palabra.',
          practitioner: 'Sin KV-Cache, generar una respuesta de 1,000 tokens obligaría a reprocesar el prompt completo 1,000 veces. Aún mejor, las APIs modernas ofrecen **Prefix Caching**: si 50 turnos comparten exactamente el mismo prompt de sistema y esquemas arriba, el servidor reutiliza el KV-Cache ya calculado, reduciendo el TTFT ~85% y el coste de entrada hasta un 90%.',
          advanced: 'En Prefill, las multiplicaciones matriz-matriz (GEMM) saturan los FLOPs de Tensor Cores (compute-bound, atención O(L²)). En Decode, generar 1 token por secuencia reduce las proyecciones a operaciones matriz-vector (GEMV) estranguladas por ancho de banda HBM. El KV-Cache baja el cómputo por paso de O(L²) a O(L) a cambio de crecimiento lineal de VRAM; PagedAttention elimina la fragmentación.',
        },
        callout: {
          label: { beginner: 'ANALOGÍA DE NOTAS ADHESIVAS', practitioner: 'REGLA DE ORO DEL PREFIX CACHE', advanced: 'HUELLA DE KV-CACHE' },
          text: {
            beginner: 'Leer un informe de 50 páginas una vez y apuntar los datos clave en notas adhesivas vence a releer las 50 páginas antes de escribir cada palabra del resumen.',
            practitioner: 'Ordena siempre el prompt del agente de MÁS ESTÁTICO a MÁS DINÁMICO: [Especificación de Sistema] → [Esquemas de Herramientas] → [Docs Compartidos] → [Historial] → [Timestamp y Turno Actual].',
            advanced: 'No mutes mensajes previos a mitad de sesión si quieres aprovechar caché de prefijo; añade turnos nuevos y compacta solo en puntos de control.',
          },
          snippet: 'KV_bytes = 2 × n_layers × n_kv_heads × d_head × L × B × bytes\nPrefix Cache Hit → ¡Omite GEMM de Prefill en el prefijo estático!',
        },
      },
      {
        id: 'b42',
        indexLabel: 'CONCEPTO 4.2 //',
        title: 'Cuantización: Encajar Gigantes — y el Compromiso Real de Calidad',
        body: {
          beginner: 'Los pesos de un modelo se guardan como decimales exactos de 16 bits (FP16). La [[term:quantization|Cuantización]] los comprime a 8 o 4 bits para correr en una laptop y escupir texto más rápido. **Ojo honesto:** no es magia gratis. En INT4 el chat normal va bien, pero **cae la precisión** en código estricto, matemáticas y hallar detalles en textos largos, sobre todo en modelos pequeños (1B–8B).',
          practitioner: 'Cuantizar FP16 → INT4 divide la VRAM por 4 y acelera Decode porque la GPU lee 4× menos bytes desde HBM. **Compromiso real:** FP8/INT8 apenas pierde ~0.5% (casi sin daño), pero **INT4 provoca caídas medibles en código complejo, JSON de herramientas y recuperación larga** (70B@INT4 suele rendir mejor que 14B@FP16). Además: ¡**cada token de salida cuesta 3–5× más que uno de entrada**!',
          advanced: 'Cuantizar pesos (W4A16 / FP8) alivia el límite HBM en Decode (en batches enormes compute-bound sin núcleos nativos INT4 puede incluso penalizar por decuantización). Los outliers en activaciones disparan perplejidad (mitigado con AWQ/SmoothQuant), y cuantizar el KV-Cache agrava el decaimiento en contexto largo. Económicamente, Output cuesta 3×–5× Input.',
        },
        callout: {
          label: { beginner: 'COMPROMISO HONESTO', practitioner: 'REGLA DE PRECISIÓN Y SALIDA', advanced: 'ROOFLINE Y ESCALA' },
          text: {
            beginner: 'Un modelo grande 70B en INT4 (~35 GB) suele seguir siendo más listo que uno chico 14B sin comprimir (~28 GB), pero modelos diminutos se vuelven frágiles en INT4.',
            practitioner: 'Usa FP8/INT8 en producción por defecto; valida INT4 con evals de código/JSON antes de lanzar y mantén respuestas concisas.',
            advanced: '70B@INT4 supera a 14B@FP16 a VRAM similar en razonamiento, mientras W4A16 en 1B–8B exige calibración AWQ cuidadosa.',
          },
          snippet: 'FP16: 100% | FP8/INT8: ~99% | INT4: 4× menos VRAM, cae en código/mate/ctx largo\nCoste API: Token de Salida ≈ 3×–5× Token de Entrada',
        },
      },
    ],
    caseStudy: {
      title: 'El Bug del Timestamp de $10,000',
      scenario: {
        beginner: 'La IA de soporte de una empresa envía un manual de 20,000 tokens junto con cada pregunta de los usuarios.',
        practitioner: 'Un agente en producción envía 20K tokens de prompt de sistema + esquemas MCP en cada turno, con la hora actual inyectada en la línea 1.',
        advanced: 'Diagnóstico de 0% de acierto en Prefix Cache y 2.4s de TTFT p95 en un bucle de agente de programación de alta frecuencia.',
      },
      before: {
        beginner: 'Como la línea 1 decía «Hora actual: 14:22:09», la IA creía que cada mensaje era un libro nuevo y releía los 20,000 tokens desde cero cada vez.',
        practitioner: 'El timestamp dinámico en la línea 1 invalidó el Prefix Cache en el 100% de las llamadas: 2.4s de espera inicial y $0.06 por llamada.',
        advanced: 'La mutación del prefijo en el byte 1 forzó un GEMM completo de Prefill de 20K en cada turno (0% cache hit, 2.4s TTFT, facturación íntegra de entrada).',
      },
      after: {
        beginner: 'Mover el reloj hasta el final dejó intacto el principio: la IA reutilizó sus apuntes y contestó 7× más rápido por una fracción del precio.',
        practitioner: 'Movieron el timestamp dinámico al mensaje final del usuario. El acierto de Prefix Cache saltó al 90%: TTFT bajó a 0.35s y coste a $0.009/llamada.',
        advanced: 'El ordenamiento estricto estático-primero desbloqueó 90% de reutilización KV de prefijo: −85% TTFT, −85% gasto de entrada y 4× más holgura de prefill en el clúster.',
      },
      deltaBadge: '−85% TTFT · 0% → 90% CACHE HIT',
    },
    labTitle: 'Osciloscopio de 3 Paneles de Física de Inferencia y KV-Cache',
    labBadge: 'LABORATORIO 04 · OSCILOSCOPIO DE HARDWARE',
    labSubtitle: {
      beginner: 'Desliza la longitud del prompt, acciona los interruptores de KV-Cache y Prefix Cache y mira reaccionar al instante la espera, velocidad y memoria GPU.',
      practitioner: 'Comprueba cómo Prefix Caching desploma TTFT y coste, cómo la Cuantización (FP16/INT8/INT4) libera VRAM y qué ocurre al apagar el KV-Cache.',
      advanced: 'Simula latencia Prefill vs. Decode, crecimiento lineal de KV-Cache bajo Batch × Longitud de Contexto y ahorro de ancho de banda en Roofline.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 04',
      question: 'Tu agente de IA envía un prompt de sistema de 25,000 tokens en cada turno, pero tu tasa de acierto de Prefix Cache es 0%. ¿Cuál es el culpable más probable?',
      options: [
        'Se inyecta un valor dinámico (como la hora exacta o un UUID de petición) cerca del inicio del prompt, invalidando todo el prefijo',
        'El Prefix Caching solo funciona cuando Temperature está configurada en 1.8',
        'El KV-Cache se desactiva automáticamente en prompts mayores a 1,000 tokens',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡En el blanco! El caché de prefijo solo reutiliza el comienzo idéntico: cambiar la línea 1 obliga a releer todo desde cero.',
        practitioner: 'Exactamente. Mueve cada variable dinámica (timestamps, IDs de sesión, turno activo) al final para que el encabezado sea idéntico byte a byte.',
        advanced: 'Exacto: las cachés de prefijo aplican hash de izquierda a derecha sobre la secuencia de tokens; mutar un solo token en el índice 5 invalida todo el KV-Cache posterior.',
      },
      explanationWrong: {
        beginner: 'El caché funciona en prompts largos y no depende de Temperature: solo necesita que el principio del prompt no cambie.',
        practitioner: 'Prefix Caching busca coincidencia exacta desde los primeros tokens. Los valores dinámicos arriba rompen la caché en cada llamada.',
        advanced: 'La reutilización de prefijo KV requiere IDs de tokens iniciales idénticos; ubica los metadatos volátiles estrictamente al sufijo del prompt.',
      },
    },
  },

  ch05: {
    id: 'ch05',
    num: '05',
    eyebrow: 'ACTO II · CAPÍTULO 05 · INGENIERÍA DE CONTEXTO',
    title: 'Ingeniería de Contexto: Memoria de Trabajo, Deterioro y Contratos',
    subtitle: {
      beginner: 'La IA no tiene memoria permanente entre llamadas. Todo lo que sabe ahora mismo debe caber sobre un único escritorio finito: la Ventana de Contexto. ¡Demasiado desorden provoca [[term:context-rot|Context Rot]]!',
      practitioner: 'Una ventana enorme no garantiza recuerdo uniforme. Domina las 4 maniobras de Higiene de Contexto —Recortar, Compactar, Anclar y Bifurcar— junto a Contratos de Prompt que convierten deseos vagos en ejecución fiable.',
      advanced: 'La longitud efectiva de contexto va por detrás del límite anunciado por dilución de atención y decaimiento en forma de U. Combina Compactación estable al prefijo, divulgación progresiva y Contratos de Prompt tipados para maximizar la relación señal-ruido (SNR).',
    },
    keyTakeaways: [
      {
        beginner: 'Piensa en la Ventana de Contexto como un escritorio limitado, no como un disco duro infinito.',
        practitioner: 'El ruido intermedio dispara «Lost in the Middle»: las reglas al inicio y al final se mantienen más nítidas.',
        advanced: 'Maximiza la SNR de tokens: poda stdout verboso, aísla logs en crudo y compacta en puntos de control.',
      },
      {
        beginner: 'Compactar resume 30 mensajes desordenados en una ficha clara para que la IA vuelva a pensar con nitidez.',
        practitioner: 'Abre un hilo nuevo al cambiar de tema en lugar de arrastrar historial irrelevante.',
        advanced: 'Nunca mutes tokens de sistema arriba a mitad del hilo; dispara compactación limpia de prefijo por checkpoints.',
      },
      {
        beginner: 'Un buen prompt dice qué quieres, qué reglas seguir, qué formato entregar y qué hacer si faltan datos.',
        practitioner: 'Un Contrato de Prompt reúne Objetivo, Restricciones, Datos Anclados, Esquema de Salida y Regla de Abstención.',
        advanced: 'La divulgación progresiva carga habilidades y docs detallados bajo demanda en vez de inflar el turno 0.',
      },
    ],
    beats: [
      {
        id: 'b51',
        indexLabel: 'CONCEPTO 5.1 //',
        title: 'Context Rot y «Perdido en el Medio»',
        body: {
          beginner: 'Imagina intentar seguir una receta cuando alguien apila encima 40 páginas de tickets de supermercado sin relación. Aunque técnicamente «quepa en tu escritorio», ¡te vas a saltar pasos! Eso es el [[term:context-rot|Context Rot]]: el modelo recuerda con claridad el inicio (tus reglas principales) y el final (tu último mensaje), mientras el centro abarrotado se vuelve borroso.',
          practitioner: 'Incluso dentro de una ventana de 200K tokens, volcar logs sin filtrar, callejones sin salida de depuración y 30 turnos de charla desploma la precisión mucho antes de llegar al 100% de capacidad. La **Compactación de Contexto** comprime el historial viejo en una instantánea densa de estado y devuelve el foco al instante.',
          advanced: 'Los pesos de atención deben sumar 1 sobre todos los tokens; los distractores roban masa de probabilidad softmax y generan claves de recuperación competidoras. La calidad efectiva cae en picada cuando el ruido domina la banda central. Combina truncamiento progresivo de salidas de herramientas con compactación estructurada de estado.',
        },
        callout: {
          label: { beginner: 'REGLA DEL ESCRITORIO', practitioner: '4 MANIOBRAS DE HIGIENE', advanced: 'DILUCIÓN Y SUMIDEROS DE ATENCIÓN' },
          text: {
            beginner: 'Cuando un chat largo empiece a olvidar tus reglas o repetir fallos, pídele un resumen del estado actual y pega esa ficha limpia en un chat nuevo.',
            practitioner: '1) Recorta stdout extenso de herramientas. 2) Compacta historial viejo en resúmenes de estado. 3) Ancla invariantes arriba y abajo. 4) Bifurca sesión limpia al cambiar de meta.',
            advanced: 'Los attention sinks concentran masa en los tokens iniciales y la ventana reciente; ancla invariantes críticos en los bordes e impón topes estrictos de salida por herramienta.',
          },
          snippet: 'Presupuesto Contexto = [Spec Anclada] + [Docs Activos] + [Estado Compactado] + [Turno Actual]\nSNR = Tokens_Señal / Tokens_Totales_Contexto',
        },
      },
      {
        id: 'b52',
        indexLabel: 'CONCEPTO 5.2 //',
        title: 'Prompting como Especificación Ejecutable',
        body: {
          beginner: 'Una frase vaga como *«Arregla mi código»* obliga a la IA a adivinar tu objetivo, estilo y límites. Un buen prompt funciona como un mini-brief claro: **qué** quieres, **qué reglas** respetar, **un ejemplo** y permiso para decir *«necesito más datos»* en vez de inventar.',
          practitioner: 'Trata los prompts de producción como interfaces de software, no como chat informal. Todo **Contrato de Prompt** sólido incluye 4 cláusulas modulares: Rol y Alcance, Restricciones Duras, Ejemplos Concretos (Few-Shot) y Criterio Explícito de Abstención / Terminado.',
          advanced: 'La ambigüedad del prompt se traduce directamente en alta entropía de salida. Especificar restricciones negativas, tipos estrictos de esquema, criterios deterministas de verificación y ramas explícitas de respaldo colapsa los modos de fallo antes de que se dispare una sola herramienta.',
        },
        callout: {
          label: { beginner: 'CLÁUSULA MÁGICA', practitioner: 'CRITERIO DE TERMINADO', advanced: 'DIVULGACIÓN PROGRESIVA' },
          text: {
            beginner: 'Añadir «Si la respuesta no está en el texto anterior, di que no lo sabes» evita al instante la mitad de las alucinaciones cotidianas.',
            practitioner: 'Define completitud objetiva («Listo cuando pasen los tests unitarios y queden cero errores de lint») en lugar de adjetivos subjetivos («Hazlo limpio»).',
            advanced: 'En vez de inyectar 15K tokens de documentación al inicio, provee un índice compacto y deja que el agente cargue especificaciones profundas solo cuando hagan falta.',
          },
          snippet: 'OBJETIVO: Corregir condición de carrera en refresh JWT\nALCANCE: Modificar solo src/auth/*\nRESPALDO: Si la spec de token no es clara, preguntar antes de editar\nLISTO: npm test auth pasa al 100%',
        },
      },
    ],
    caseStudy: {
      title: 'Escapando del Pantano de Depuración de 45 Turnos',
      scenario: {
        beginner: 'Un estudiante pasa una hora depurando un error web en un único hilo gigante hasta que la IA empieza a reintroducir código roto anterior.',
        practitioner: 'Una sesión de programación de 45 turnos saturada de trazas viejas e intentos descartados empieza a alucinar APIs obsoletas.',
        advanced: 'Resolución de envenenamiento de contexto multiturno en una sesión larga de refactorización autónoma.',
      },
      before: {
        beginner: 'Cada nuevo error se pegaba al final del mismo chat interminable. La IA se confundió con sus propios fallos previos y entró en círculos.',
        practitioner: 'Contexto en 91K/128K tokens lleno de 3 intentos de arquitectura contradictorios. El modelo revertía arreglos que había hecho 15 turnos antes.',
        advanced: 'Autoimitación en contexto: ediciones fallidas antiguas dentro del historial sesgaban la atención a repetir patrones rotos pese a correcciones explícitas del usuario.',
      },
      after: {
        beginner: 'Pidió un resumen de 10 líneas con el estado funcional y el error exacto, abrió un hilo nuevo ¡y resolvió el bug en la primera respuesta!',
        practitioner: 'Aplicó Compactación de Contexto a un brief estructurado de 400 tokens (causa confirmada + archivos actuales + test fallido). Resuelto limpio en el turno 1.',
        advanced: 'La compactación por checkpoint purgó trayectorias tóxicas preservando invariantes verificados; la SNR saltó del 19% al 88% y la solución funcionó a la primera.',
      },
      deltaBadge: 'ATASCADO 45 TURNOS → RESUELTO TURNO 1',
    },
    labTitle: 'Conducto Presurizado de Contexto y Forja de Contratos',
    labBadge: 'LABORATORIO 05 · CONDUCTO DE PARTÍCULAS DE CONTEXTO',
    labSubtitle: {
      beginner: 'Observa las partículas de tokens entrar al tubo de memoria, inúndalo con logs para ver desvanecerse el centro ¡y luego pulsa Compactar!',
      practitioner: 'Prueba el desalojo por desborde, roturas de Prefix Cache por timestamp dinámico, recuperación por Compactación y arma un Contrato de Prompt de 4 cláusulas.',
      advanced: 'Monitoriza en vivo la curva de recuerdo en U, degradación de SNR por inundación de stdout, estabilidad de prefijo y ganancia modular del contrato.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 05',
      question: 'A tu agente de código todavía le queda un 30% libre en su ventana de 128K tokens, pero empieza a ignorar una regla que le diste hace 20 turnos. ¿Por qué?',
      options: [
        'Context Rot («Lost in the Middle»): los logs ruidosos y turnos viejos diluyeron la atención sobre las instrucciones del centro',
        'El modelo borró permanentemente los pesos de su red neuronal durante el chat',
        'Las ventanas de contexto dejan de funcionar por completo al pasar del 50% de uso',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡Exacto! Que quepa en el escritorio no basta: enterrar una regla bajo papeles hace que la IA la pase por alto.',
        practitioner: 'En el clavo. Una alta relación señal-ruido, el anclaje en los bordes y compactar a tiempo importan mucho más que el tamaño bruto de la ventana.',
        advanced: 'Correcto: la dilución de atención sobre tokens ruidosos en la banda media degrada el recuerdo efectivo mucho antes del límite duro de tokens.',
      },
      explanationWrong: {
        beginner: 'El cerebro de la IA no se borra: ¡simplemente perdió de vista la regla sepultada en el desorden central del chat!',
        practitioner: 'Los modelos operan hasta el 100% de su capacidad sin alterar pesos; el culpable es la dilución de atención en un centro saturado de ruido.',
        advanced: 'Los pesos permanecen congelados en inferencia; los tokens distractores en la zona media reducen la masa softmax sobre las restricciones previas.',
      },
    },
  },

  ch06: {
    id: 'ch06',
    num: '06',
    eyebrow: 'ACTO II · CAPÍTULO 06 · CONOCIMIENTO Y VERDAD',
    title: 'Grounding y RAG Híbrido: Conectando la IA a la Verdad Viva',
    subtitle: {
      beginner: 'La memoria de una IA se congela el día que termina su entrenamiento, así que adivinar datos recientes provoca [[term:hallucination|Alucinaciones]]. ¡[[term:rag-grounding|RAG]] convierte un examen a libro cerrado en uno a libro abierto!',
      practitioner: 'El enfoque ingenuo de «cortar cada 500 caracteres + búsqueda vectorial» falla con códigos de error exactos, tablas y SKUs. La recuperación en producción une Chunking inteligente, [[term:hybrid-rrf-rerank|Búsqueda Híbrida (BM25 + Denso + RRF)]] y un Reranker Cross-Encoder.',
      advanced: 'Separa el razonamiento paramétrico del conocimiento no paramétrico. Optimiza de extremo a extremo la geometría contextual de chunks, la fusión dispersa/densa RRF(d) = Σ 1/(k + r_i(d)), el reranking cross-encoder en dos etapas y las citas ancladas con alta fidelidad.',
    },
    keyTakeaways: [
      {
        beginner: 'RAG busca primero las páginas reales actualizadas y se las entrega a la IA antes de que escriba una sola palabra.',
        practitioner: 'Los vectores captan sinónimos; las palabras clave (BM25) clavan códigos exactos como ERR-5019. ¡Usa ambos!',
        advanced: 'Descompón todo fallo de RAG estrictamente en Recall de Recuperación, Precisión de Ranking y Fidelidad de Generación.',
      },
      {
        beginner: 'Cortar mal un documento parte las respuestas por la mitad; un buen solapamiento mantiene intactas las frases.',
        practitioner: 'Añade el título del documento y la sección a cada chunk para que ningún párrafo aislado pierda contexto.',
        advanced: 'Dos etapas —recuperación rápida (HNSW + BM25 top-50) → rerank Cross-Encoder (top-5)— maximizan precisión por ms.',
      },
      {
        beginner: 'Exige citas y decir «no lo sé» cuando falte evidencia para frenar respuestas inventadas con seguridad.',
        practitioner: 'El Contexto Largo no mata a RAG: usa RAG para buscar entre 10,000 docs y Contexto Largo para razonar sobre los 5 mejores.',
        advanced: 'Impón verificación de afirmación-a-chunk en línea para llevar las alucinaciones sin respaldo casi a cero.',
      },
    ],
    beats: [
      {
        id: 'b61',
        indexLabel: 'CONCEPTO 6.1 //',
        title: 'Memoria a Libro Cerrado vs. Grounding a Libro Abierto',
        body: {
          beginner: 'Preguntarle a un LLM sobre una política de tu empresa actualizada ayer es como examinar a libro cerrado a un estudiante brillante sobre apuntes que nunca recibió: por querer ayudar, adivina algo creíble ([[term:hallucination|Alucinación]]). [[term:rag-grounding|RAG]] busca primero en tus documentos reales, pone los párrafos exactos frente al modelo y le pide responder solo con esas fuentes.',
          practitioner: 'Cómo troceas los documentos (**Chunking**) hace o deshace tu RAG. Chunks diminutos parten oraciones y tablas por la mitad; chunks gigantes diluyen la similitud. Añadir un pequeño solapamiento y un encabezado contextual (`[Doc: Política Reembolsos 2026 > Reglas UE]`) dispara la calidad de recuperación.',
          advanced: 'Los pesos paramétricos brillan en razonamiento y fluidez lingüística, no en hechos volátiles o privados. RAG externaliza el conocimiento en un índice con actualización instantánea y control de permisos ACL por usuario. Los prefijos contextuales resuelven pronombres ambiguos dentro de chunks aislados antes de generar el embedding.',
        },
        callout: {
          label: { beginner: 'REGLA DEL LIBRO ABIERTO', practitioner: 'RAG VS. CONTEXTO LARGO', advanced: 'TRÍADA DE FALLOS EN RAG' },
          text: {
            beginner: 'RAG no reentrena la IA: ¡simplemente le pasa la hoja de apuntes correcta para esa pregunta concreta!',
            practitioner: '¿Tienes 3 archivos? Pégalos en Contexto Largo. ¿Tienes 5,000 docs o necesitas permisos por usuario? Usa RAG Híbrido para traer los 5 clave.',
            advanced: '¡No culpes al LLM antes de auditar la recuperación! Mide Context Recall (¿lo trajimos?), Context Precision (¿quedó arriba?) y Faithfulness (¿se ciñó al texto?).',
          },
          snippet: 'Pipeline: Consulta → [Índice Chunks] → Top-K Evidencia → Prompt Anclado → Respuesta Citada',
        },
      },
      {
        id: 'b62',
        indexLabel: 'CONCEPTO 6.2 //',
        title: 'Por Qué Falla Solo Vectores: Búsqueda Híbrida y Reranking',
        body: {
          beginner: 'La búsqueda por significado (Embeddings) es genial cuando alguien pregunta *«¿cómo me devuelven el dinero?»* y el manual dice *«reembolsos»*. ¡Pero si busca un código exacto como `ERR-5019`, el significado se vuelve borroso! La [[term:hybrid-rrf-rerank|Búsqueda Híbrida]] une búsqueda por significado Y coincidencia exacta de palabras, y luego deja que un Reranker cuidadoso elija los ganadores.',
          practitioner: 'Los bi-encoders vectoriales codifican consulta y documento por separado: rapidísimos sobre millones de chunks, pero ciegos a tokens raros exactos e interacciones finas entre términos. Fusionar BM25 (léxico exacto) + Vectores Densos con **Reciprocal Rank Fusion (RRF)** y pasar el top-20 a un **Reranker Cross-Encoder** eleva la precisión real entre 20% y 35%.',
          advanced: 'Los bi-encoders comprimen un chunk completo en un único punto de R^d creando un cuello de botella informativo. Los cross-encoders concatenan `[Consulta, Chunk]` y ejecutan autoatención completa token-a-token entre ambos, dando puntuaciones de relevancia muchísimo más nítidas con mayor coste por par: de ahí el embudo canónico recuperar top-50 → reordenar top-5.',
        },
        callout: {
          label: { beginner: 'DOS DETECTIVES', practitioner: 'PILA RECOMENDADA', advanced: 'FÓRMULA RRF' },
          text: {
            beginner: 'La búsqueda por palabra clave es una lupa para IDs exactos; la vectorial entiende sinónimos. Juntas no dejan escapar nada.',
            practitioner: 'Pila base de producción: Chunks Contextuales → BM25 + Vector Denso → Fusión RRF → Reranker Cross-Encoder (top 3–5) → Citas Obligatorias.',
            advanced: 'RRF es invariante a la escala: fusiona puntuaciones BM25 y coseno incomparables usando solo posiciones de ranking r_i(d) con constante de suavizado k=60.',
          },
          snippet: 'RRF(d) = Σ_i  1 / (60 + rank_i(d))\nEtapa 1: ANN + BM25 (Top 50) → Etapa 2: Cross-Encoder (Top 5)',
        },
      },
      {
        id: 'b63',
        indexLabel: 'CONCEPTO 6.3 //',
        title: 'Prompt vs. RAG vs. Fine-Tuning (LoRA) — más ACL y Docs Caducos',
        body: {
          beginner: 'Quien empieza siempre pregunta: *«¿Debo reentrenar la IA con mis PDFs?»* ¡Casi nunca de entrada! Empieza con un **Prompt** claro para reglas, añade **RAG** para archivos vivos y privados, y guarda **[[term:fine-tuning-lora|Fine-Tuning (LoRA)]]** para fijar estilo o acelerar un modelo pequeño. ¡Y asegura que RAG respete **permisos ACL**!',
          practitioner: 'Memoriza esta regla: **RAG es para conocimiento vivo; Fine-Tuning es para conducta, estilo y destilación.** Meter políticas cambiantes en pesos LoRA caduca rápido y jamás filtra permisos **ACL por usuario**. Mantén reindexación incremental (`updated_at`) y filtros ACL previos a la búsqueda.',
          advanced: 'Separa ejes limpiamente: ICL/Prompting moldea tareas sin coste de entrenamiento; RAG Híbrido con filtrado ACL pre-consulta e invalidación incremental gobierna hechos volátiles; SFT/LoRA ajusta P(y|x) para sintaxis o destilación de latencia sin convertir los pesos en base de datos.',
        },
        callout: {
          label: { beginner: 'QUÉ ELEGIR', practitioner: 'HIGIENE ACL E ÍNDICES', advanced: 'MATRIZ DE ADAPTACIÓN' },
          text: {
            beginner: 'Reglas → Prompt. Hechos privados frescos → RAG. Estilo propio o modelo mini rápido → Fine-Tuning. ¡Filtra siempre permisos en RAG!',
            practitioner: 'Aplica filtros ACL del usuario dentro de la búsqueda vectorial + BM25 *antes* de entregar fragmentos al LLM y purga docs eliminados.',
            advanced: 'Orden: Prompt → RAG Híbrido + ACL pre-consulta → LoRA solo cuando las evals prueben brecha de formato o ROI de destilación.',
          },
          snippet: 'Reglas / Flujo → Contrato de Prompt\nHechos Vivos / Privados → RAG Híbrido + Filtro ACL\nTono / Destilación → LoRA Fine-Tuning (no para hechos cambiantes)',
        },
      },
    ],
    caseStudy: {
      title: 'El Código de Error Invisible (ERR-5019)',
      scenario: {
        beginner: 'Un ingeniero pregunta a la IA interna de soporte cómo arreglar un error repentino de base de datos llamado ERR-5019.',
        practitioner: 'Bot de documentación técnica interna montado solo sobre búsqueda vectorial densa en 4,000 runbooks Markdown.',
        advanced: 'Evaluación de recuperación HNSW solo densa frente a RRF Híbrido + reranking Cross-Encoder en incidentes de alta especificidad.',
      },
      before: {
        beginner: 'La búsqueda por significado no sabía qué era «ERR-5019», así que trajo guías genéricas de «tiempo de espera agotado»… ¡y la IA dio una solución equivocada!',
        practitioner: 'La búsqueda solo vectorial ubicó guías genéricas de timeout en #1–#3; el runbook real de ERR-5019 cayó al puesto #19, disparando una solución alucinada.',
        advanced: 'El identificador alfanumérico fuera de vocabulario sufrió mala alineación en el bi-encoder (Recall@3 = 0%), forzando generación sin anclaje.',
      },
      after: {
        beginner: 'Añadir búsqueda exacta de palabras + un Reranker acertó de lleno con la página exacta de ERR-5019 y citó los 2 pasos reales.',
        practitioner: 'Activaron BM25 + fusión RRF densa + reranker Cross-Encoder. El runbook exacto de ERR-5019 saltó al puesto #1 con cita 100% fiel.',
        advanced: 'RRF Híbrido metió el candidato en el top-5 y la atención cruzada del Cross-Encoder lo fijó en #1 (score 0.96), reduciendo alucinaciones del 31% al 2%.',
      },
      deltaBadge: 'PUESTO #19 → #1 · ALUCINACIONES −94%',
    },
    labTitle: 'Simulador de 4 Etapas de RAG Híbrido y Flujo de Chunking',
    labBadge: 'LABORATORIO 06 · FLUJO DE RECUPERACIÓN HÍBRIDA',
    labSubtitle: {
      beginner: 'Trocea un documento con deslizadores, prueba un código de error exacto frente a una pregunta normal y observa cómo Híbrido + Reranker vence las alucinaciones.',
      practitioner: 'Compara Solo BM25, Solo Vector, RRF Híbrido e Híbrido + Reranker en 3 consultas diagnósticas con Recall@3 y Riesgo de Alucinación en vivo.',
      advanced: 'Inspecciona cómo interactúan de extremo a extremo el solapamiento de cortes, picos léxicos dispersos, vecindarios coseno densos y reranking cross-encoder.',
    },
    challenge: {
      tag: 'RETO DE INTUICIÓN · 06',
      question: '¿Por qué la Búsqueda Híbrida (BM25 + Vectores Densos + Reranker) supera sistemáticamente a la búsqueda puramente vectorial en aplicaciones reales?',
      options: [
        'BM25 clava identificadores y códigos exactos mientras los vectores captan sinónimos, y el reranker afina la relevancia consulta-fragmento',
        'La búsqueda vectorial pura no puede leer frases en español o inglés',
        'La búsqueda híbrida elimina por completo la necesidad de un modelo de lenguaje',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '¡Clavado! Unir búsqueda exacta de palabras con búsqueda de significado te da lo mejor de ambos mundos.',
        practitioner: 'Exactamente: precisión léxica + recuerdo semántico + reranking cross-encoder cierran casi todas las brechas habituales de recuperación.',
        advanced: 'Correcto: la complementariedad dispersa/densa cubre tanto tokens exactos OOV como paráfrasis semánticas, mientras la atención cruzada elimina el cuello de botella del bi-encoder.',
      },
      explanationWrong: {
        beginner: 'Los vectores entienden muy bien las frases, solo flaquean con IDs exactos como códigos de error; unirlos con palabras clave soluciona ese vacío.',
        practitioner: 'Los vectores destacan en semántica pero pierden cadenas exactas poco frecuentes (SKUs, códigos). La fusión híbrida + reranking resuelve ambos.',
        advanced: 'Los bi-encoders densos pierden especificidad léxica exacta; la fusión RRF con BM25 más el reranker cross-encoder restauran la precisión top-k.',
      },
    },
  },
};
