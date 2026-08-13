#!/bin/bash

#==============================================================================
# ATOMIC NEXT.JS DEPLOYMENT SCRIPT
#
# Realiza un despliegue atómico sin tiempo de inactividad para una aplicación
# Next.js gestionada por PM2. Utiliza una configuración externa y un archivo
# ecosystem.config.js compartido para máxima flexibilidad y seguridad.
#
# Version: 2.0
#==============================================================================

# --- SECCIÓN DE AYUDA Y USO ---
usage() {
    cat << EOF
Atomic Next.js Deployment Script

Realiza un despliegue atómico (sin tiempo de inactividad) para una aplicación
Next.js gestionada por PM2, basándose en un archivo de configuración.

Uso:
  $(basename "$0") /ruta/a/proyecto.conf [--force]
  $(basename "$0") -h | --help

Argumentos:
  /ruta/a/proyecto.conf   Ruta absoluta al archivo de configuración.

Opciones:
  --force                  Fuerza el despliegue aunque no haya nuevos commits.
  -h, --help               Muestra este mensaje de ayuda y sale.
EOF
}

# --- PROCESAMIENTO DE ARGUMENTOS ---
if [[ "$1" == "-h" || "$1" == "--help" ]]; then usage; exit 0; fi
if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then echo "Error: Argumentos incorrectos." >&2; usage; exit 1; fi

CONFIG_FILE="$1"
FORCE_DEPLOY=false
if [[ "$2" == "--force" ]]; then FORCE_DEPLOY=true; fi

# --- CARGA DE CONFIGURACIÓN ---
if [ ! -f "$CONFIG_FILE" ]; then echo "Error: Archivo de configuración no encontrado en: $CONFIG_FILE" >&2; exit 1; fi
source "$CONFIG_FILE"
RELEASES_TO_KEEP=${RELEASES_TO_KEEP:-5}

# --- DEFINICIÓN DE DIRECTORIOS ---
RELEASES_DIR="$PROJECT_BASE_DIR/releases"
SHARED_DIR="$PROJECT_BASE_DIR/shared"
CURRENT_DIR="$PROJECT_BASE_DIR/current"
RELEASE_NAME=$(date +"%Y%m%d%H%M%S")
NEW_RELEASE_DIR="$RELEASES_DIR/$RELEASE_NAME"
ECOSYSTEM_CONFIG_PATH="$SHARED_DIR/ecosystem.config.js"

# --- FUNCIÓN PARA MANEJAR ERRORES ---
handle_error() {
    local error_message="$1"
    echo "$(date): ERROR: $error_message" >> "$LOG_FILE"
    MESSAGE="{\"text\":\"❌ ERROR en despliegue de Next.js ('$PM2_APP_NAME' - '$DEPLOY_BRANCH'): $error_message.\"}"
    curl -s -X POST -H 'Content-Type: application/json' "$CHAT_WEBHOOK_URL" -d "$MESSAGE"
    rm -rf "$NEW_RELEASE_DIR"
    exit 1
}

# --- LÓGICA DEL SCRIPT ---
exec >> "$LOG_FILE" 2>&1
echo "-------------------------------------------"
echo "$(date): Iniciando verificación para la app '$PM2_APP_NAME' (rama '$DEPLOY_BRANCH')"

# Comprobación de commits para decidir si se despliega.
if [ ! -d "$CURRENT_DIR" ]; then
    echo "$(date): No existe el directorio 'current'. Se procederá con el despliegue inicial."
else
    REMOTE_HASH=$(git ls-remote "$GIT_REPO_URL" "$DEPLOY_BRANCH" | awk '{print $1}')
    if [ -z "$REMOTE_HASH" ]; then handle_error "No se pudo obtener el commit hash remoto. Revisa la URL y los permisos."; fi
    cd "$CURRENT_DIR" || handle_error "No se pudo acceder a '$CURRENT_DIR'."
    LOCAL_HASH=$(git rev-parse HEAD)

    if [ "$LOCAL_HASH" = "$REMOTE_HASH" ] && [ "$FORCE_DEPLOY" = false ]; then
        echo "$(date): No hay nuevos commits y no se usó --force. No se requiere despliegue."
        exit 0
    elif [ "$FORCE_DEPLOY" = true ]; then
        echo "$(date): Opción --force detectada. Forzando despliegue."
    else
        echo "$(date): Nuevo commit detectado ($REMOTE_HASH). Iniciando despliegue."
    fi
fi

# --- PROCESO DE DESPLIEGUE ---
echo "$(date): Creando directorio para el nuevo release: $NEW_RELEASE_DIR"
git clone --depth 1 --branch "$DEPLOY_BRANCH" "$GIT_REPO_URL" "$NEW_RELEASE_DIR" || handle_error "'git clone' falló"
cd "$NEW_RELEASE_DIR" || handle_error "No se pudo acceder al nuevo release"

echo "$(date): Creando enlace simbólico para el archivo .env..."
ln -s "$SHARED_DIR/.env" "$NEW_RELEASE_DIR/.env" || handle_error "Falló la creación del enlace simbólico para .env"

echo "$(date): Instalando dependencias con npm install..."
npm install || handle_error "'npm install' falló"

echo "$(date): Construyendo la aplicación con npm run build..."
npm run build || handle_error "'npm run build' falló"

echo "$(date): Activando el nuevo release..."
ln -sfn "$NEW_RELEASE_DIR" "$CURRENT_DIR"

echo "$(date): Recargando la aplicación en PM2 usando la configuración de '$ECOSYSTEM_CONFIG_PATH'..."
if [ ! -f "$ECOSYSTEM_CONFIG_PATH" ]; then
    handle_error "El archivo ecosystem.config.js no se encontró en: $ECOSYSTEM_CONFIG_PATH"
fi
# Usa --env production para cargar las variables de entorno de producción del ecosystem.config.js
pm2 kill --name="$PM2_APP_NAME"
pm2 startOrReload "$ECOSYSTEM_CONFIG_PATH" --env production || handle_error "'pm2 startOrReload' falló"
pm2 save || handle_error "'pm2 save' falló. Asegúrate de que PM2 tiene permisos para escribir."

echo "$(date): Limpiando releases antiguos. Se conservarán los últimos $RELEASES_TO_KEEP."
if (( RELEASES_TO_KEEP > 0 )); then
    num_to_skip=$(($RELEASES_TO_KEEP + 1))
    ls -1dt "$RELEASES_DIR"/* | tail -n +$num_to_skip | xargs -I {} rm -rf {}
fi

# Notificación de éxito
COMMIT_HASH=$(git rev-parse --short HEAD)
echo "$(date): Despliegue para '$PM2_APP_NAME' finalizado con éxito (commit: $COMMIT_HASH)."
MESSAGE="{\"text\":\"✅ Despliegue de Next.js para '$PM2_APP_NAME' (rama '$DEPLOY_BRANCH', commit $COMMIT_HASH) finalizado correctamente.\"}"
curl -s -X POST -H 'Content-Type: application/json' "$CHAT_WEBHOOK_URL" -d "$MESSAGE"
echo "-------------------------------------------"
