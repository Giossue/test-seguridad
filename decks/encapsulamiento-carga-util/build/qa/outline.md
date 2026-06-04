# Deck Outline

- File: /home/giossue/Documentos/tunel-encaosulamiento/decks/encapsulamiento-carga-util/build/encapsulamiento-de-la-carga-til-en-modo-t-nel.pptx
- Slides: 8

## Slide 1: (No title)

Body:
- BOARD BRIEF
- Encapsulamiento de la carga útil en Modo Túnel
- Cómo un paquete original se envuelve, viaja por el túnel y se recupera en destino
- RISK
- CONTROL
- ACTION
- Tema general · Enfoque: encapsulamiento de carga útil

Notes:
- Abrir delimitando el tema: no se explicará una implementación ni un sistema; se explicará el concepto general de encapsular la carga útil en modo túnel.

## Slide 2: (No title)

Body:
- ¿Qué es la carga útil?
- La información principal que se desea transportar
- Puede representar un mensaje, una solicitud, un archivo o datos de una aplicación.
- No es la envoltura de transporte: es el contenido que viaja dentro.
- En modo túnel, esa carga queda contenida dentro de un paquete original.
- FOCUS
- Carga útil = contenido principal
- Encapsular = envolver para transportar
- El foco está en el contenido y sus capas
- La explicación se mantiene conceptual
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 2/8

Notes:
- Explicar con una analogía: la carga útil es como el documento dentro de un sobre; el sobre puede cambiar, pero el documento es el contenido central.

## Slide 3: (No title)

Body:
- Modo Túnel: idea general
- El paquete original viaja dentro de una nueva envoltura externa
- Origen
- El emisor prepara el paquete original con su cabecera y su carga útil.
- Túnel
- El paquete original se coloca dentro de una envoltura externa para atravesar el trayecto.
- Destino
- El receptor retira la envoltura y vuelve a trabajar con el paquete original.
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 3/8

Notes:
- Usar la secuencia origen-túnel-destino. Remarcar que el paquete original no desaparece: queda contenido dentro de una nueva envoltura durante el tránsito.

## Slide 4: (No title)

Body:
- Antes del encapsulamiento
- El paquete original aún no ha sido envuelto
- Cabecera original
- Describe el paquete desde la perspectiva original.
- Acompaña a los datos antes de entrar al túnel.
- Permanece como parte del contenido interno.
- Carga útil
- Contiene la información principal que se desea enviar.
- Viaja junto con la cabecera original.
- Será conservada dentro de la nueva estructura.
- Representación conceptual: [Cabecera original] + [Carga útil].
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 4/8

Notes:
- Esta diapositiva fija la estructura base. Antes de encapsular, solo observamos el paquete original compuesto por cabecera original y contenido.

## Slide 5: (No title)

Body:
- Después del encapsulamiento
- Una nueva envoltura externa contiene al paquete original
- Lectura visual: [Cabecera externa] + [Paquete original: cabecera original + carga útil].
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 5/8

Notes:
- Explicar por capas: primero aparece la envoltura externa; dentro se conserva el paquete original; dentro de ese paquete está la carga útil.

## Slide 6: (No title)

Body:
- Proceso de encapsulamiento
- De la carga útil al paquete encapsulado
- 1
- Identificar
- Se reconoce la carga útil que debe transportarse.
- 2
- Conservar
- El paquete original se mantiene como contenido interno.
- 3
- Envolver
- Se agrega una nueva estructura externa para el tránsito.
- 4
- Transportar
- El paquete encapsulado atraviesa el túnel hacia el destino.
- 5
- Recuperar
- El extremo receptor retira la envoltura y accede al contenido.
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 6/8
- La carga útil no viaja sola: viaja contenida dentro del paquete original y su nueva envoltura externa.

Notes:
- Narrar los cinco pasos en orden. Evitar entrar en mecanismos avanzados: el objetivo es entender la transformación visual del paquete.

## Slide 7: (No title)

Body:
- Desencapsulamiento
- El receptor invierte el proceso para recuperar el contenido
- El paquete encapsulado llega al destino del túnel.
- Se separa la envoltura externa.
- Se recupera el paquete original.
- La carga útil queda disponible para ser procesada.
- FOCUS
- Paquete encapsulado
- Retirar envoltura
- Paquete original
- Carga útil recuperada
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 7/8

Notes:
- Explicar que es el camino inverso del encapsulamiento. La envoltura externa cumple su papel durante el tránsito y luego se retira.

## Slide 8: (No title)

Body:
- Importancia del encapsulamiento
- Por qué la envoltura externa facilita el transporte
- Organiza el contenido
- Distingue entre lo que se quiere transportar y la estructura usada para llevarlo.
- Permite el tránsito por túnel
- El paquete original viaja contenido dentro de una nueva envoltura externa, adecuada para el trayecto.
- Facilita la recuperación
- Al final del trayecto, el receptor retira la envoltura y accede nuevamente a la carga útil original.
- Sources: Material de clase — Encapsulamiento de carga útil en modo túnel
- 8/8

Notes:
- Cerrar destacando tres ideas: organización, transporte y recuperación. La frase final puede usarse como conclusión de la exposición.
