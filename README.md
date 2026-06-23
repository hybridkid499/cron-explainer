# Cron Explainer

Una herramienta que traduce expresiones cron a lenguaje humano y te dice cuándo
se van a ejecutar. Todo del lado del cliente: sin backend, sin dependencias, sin
build.

## ¿Por qué?

Sinceramente, porque sí. Nadie pidió un cron explainer más —ya existen
librerías que hacen esto—. Pero justamente esa es la gracia: lo armé **sin usar
ninguna**, de cero, para tener una excusa de implementar la lógica a mano en vez
de instalar un paquete y listo.

O sea, el proyecto en sí no resuelve ningún problema del mundo que no esté ya
resuelto. Lo interesante está adentro, no afuera.

## Qué tiene adentro

Tres piezas de lógica, cada una sin saber nada del DOM (puro input → output):

- **`parser.js`** — valida y parsea los 5 campos del cron. Soporta `*`, valores,
  rangos (`9-17`), listas (`1,3,5`) y pasos (`*/15`). Devuelve la estructura
  parseada *y* los valores expandidos.
- **`describe.js`** — convierte eso en texto: `*/15 9-17 * * 1-5` → "Cada 15
  minutos, entre las 9 y las 17, de lunes a viernes".
- **`schedule.js`** — calcula las próximas ejecuciones simulando minuto a minuto
  (le delego a `Date` todo el lío de fines de mes y años bisiestos).
- **`app.js`** — cablea las tres a la UI. La vista solo orquesta y pinta, no
  piensa.

Un detalle: cuando el día-del-mes **y** el día-de-semana
están los dos restringidos, el cron real los combina con **OR**, no con AND
(`0 0 13 * 5` corre cada día 13 *y* cada viernes, no solo los viernes 13). El
describer y el scheduler respetan eso, así que lo que dice y lo que calcula
siempre coinciden.



## Cosas que no hace (a propósito)

- Solo el cron estándar de 5 campos. Nada de macros (`@daily`), nombres (`JAN`,
  `MON`) ni extensiones Quartz.
- Las fechas se calculan en **tu zona horaria local**, no en UTC. Es una
  herramienta para entender, no para producción.

## Stack

JavaScript vanilla (módulos ES), HTML y CSS. Sin frameworks, sin dependencias.