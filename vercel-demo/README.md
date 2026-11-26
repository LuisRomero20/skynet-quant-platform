# Skynet Quant · Laboratorio de fútbol en Vercel

Adaptación independiente del portafolio con interfaz en español y simulación interactiva de resultados local/empate/visitante. Conserva el supuesto de goles Poisson independientes del motor original, pero amplía la matriz de goles a 0–32 por equipo y normaliza su masa. No replica todo Streamlit, no entrena Random Forest y no muestra métricas de acierto: sus escenarios son hipotéticos. No guarda resultados, no consulta APIs externas y no necesita credenciales, base de datos ni paquetes Python de terceros.

## Ejecutar localmente

Desde esta carpeta, con Python 3.12:

```sh
python -m unittest discover -s tests -v
python serve_local.py
```

Abre http://127.0.0.1:8174. Cambia un supuesto, recalcula y comprueba que las probabilidades cambien. Con ambos valores en cero el resultado es empate al 100 %.

## Configuración de Vercel

- Repositorio: `LuisRomero20/skynet-quant-platform`. Este código nuevo puede residir inicialmente en una rama de revisión.
- **Root Directory**: `vercel-demo` (no la raíz del repositorio). Preset **Other**, sin comandos personalizados. Python 3.12 definido en `pyproject.toml`. Vercel detecta las funciones Python independientes de `api/`. La configuración incluye `public` como directorio de salida estática; no añadir comandos ni una sobrescritura del directorio desde el panel.
- Sin variables, provisión externa, disco de escritura ni integraciones.
- Abrir primero la vista previa y verificar `/`, `/api/salud` y `/api/simular?local=1.6&visitante=1.1`, además de los controles del navegador. No presentar una URL como funcional sin comprobar el flujo.
- Documentación [Python en Vercel](https://vercel.com/docs/functions/runtimes/python) y [configuración](https://vercel.com/docs/project-configuration).
