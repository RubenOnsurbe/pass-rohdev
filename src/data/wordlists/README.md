# Listas de palabras

Listas para generar frases de paso. Van empaquetadas en el proyecto: no se descarga nada en tiempo de ejecución.
Formato: una palabra por línea, en minúsculas, sin repetidas.

| Archivo | Palabras | Bits por palabra |
|---|---|---|
| `es.txt` | 8157 | log2(8157) ≈ 12,99 |
| `en.txt` | 7776 | log2(7776) ≈ 12,92 |

## `es.txt` (español)

- **Fuente:** `diceware/wordlists/wordlist_es.txt` del proyecto [ulif/diceware](https://github.com/ulif/diceware), descargada el 16/12/2026.
  SHA-256 del original: `20e7e54f4d1fa1d7e23aca0d11002ef42b1ac140ff9f3494b8e2f5f0ad686c35`.
- **Autoría:** el archivo [COPYRIGHT](https://github.com/ulif/diceware/blob/master/COPYRIGHT) del proyecto indica
  «Copyright: 2024 victordargallo». La [documentación](https://diceware.readthedocs.io/en/latest/wordlists.html)
  atribuye la lista a [@jawlenskys](https://github.com/jawlenskys), a partir del diccionario de español de Debian y de las
  palabras más frecuentes del Corpus de Referencia del Español Actual (CREA) de la RAE.
- **Licencia:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- **Cambios:** se han quitado 35 palabras vulgares, sexuales, violentas o que pueden resultar ofensivas en una
  combinación al azar (de 8192 a 8157 palabras). Las palabras eliminadas son:
  cojones, culo, drogas, follar, gitana, gitanos, hitler, hostias, jodas, joder, jodido, mataran, matarla, matarle,
  matarme, mataron, matarse, mear, mierda, morirme, morirse, nalgas, negras, negros, orgasmo, pedos, porno, putas,
  putin, puto, sexos, stalin, tetas, violada, vomitar.

## `en.txt` (inglés)

- **Fuente:** [EFF Large Wordlist](https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt), de la
  Electronic Frontier Foundation ([presentación](https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases)),
  descargada el 16/12/2026. SHA-256 del original: `addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e`.
- **Licencia:** [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/).
- **Cambios:** se ha quitado la columna de tiradas de dados (`11111`, `11112`…) y se deja solo la palabra.
  Las 7776 palabras no cambian.

## Si cambias una lista

Actualiza la tabla de tamaños: la entropía de la frase de paso depende de ella. Los tests comprueban que no haya
palabras repetidas ni vacías.
