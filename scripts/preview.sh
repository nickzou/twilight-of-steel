#!/bin/sh
# Preview environments: one throwaway WordPress per pull request, at
# https://pr-<number>.<domain>, behind basic auth. Runs on the server, called
# by .github/workflows/preview.yml over SSH:
#
#   preview.sh up <number> <image tag>   (password on stdin)
#   preview.sh down <number>
#
# `up` creates the preview the first time (WordPress installed, sample content
# seeded with `wp twilight seed`) and deploys the new image every time after.
# `down` deletes it: containers, database and uploads.
#
# The password protects the site (basic auth, user "preview") and is the
# WordPress admin's (user "admin").
#
# Each preview is its own compose project (tos-pr-<number>) with its own
# database, using compose.yaml and compose.preview.yaml from this directory.
set -eu

cd "$(dirname "$0")"
BASE=$(pwd)
DOMAIN=${PREVIEW_DOMAIN:-twilightofsteel.com}
IMAGE=ghcr.io/nickzou/twilight-of-steel

usage() {
  echo "usage: $0 up <number> <image tag> < password | $0 down <number>" >&2
  exit 64
}

[ $# -ge 2 ] || usage
ACTION=$1
NUMBER=$2
case $NUMBER in '' | *[!0-9]*) usage ;; esac

NAME=tos-pr-$NUMBER
DIR=$BASE/pr-$NUMBER
HOST=pr-$NUMBER.$DOMAIN

compose() {
  docker compose --project-name "$NAME" --env-file "$DIR/.env" \
    -f "$BASE/compose.yaml" -f "$BASE/compose.preview.yaml" "$@"
}

wp() {
  compose run --rm --no-deps cli wp "$@"
}

# Old images of this preview: every pr-<number>-* tag but the one in use.
remove_images() {
  docker images "$IMAGE" --format '{{.Repository}}:{{.Tag}}' |
    grep -e ":pr-$NUMBER-" | grep -v -x -e "$IMAGE:${1:-}" |
    xargs -r docker rmi >/dev/null 2>&1 || true
}

case $ACTION in
up)
  [ $# -eq 3 ] || usage
  TAG=$3
  IFS= read -r PASSWORD || true
  [ -n "$PASSWORD" ] || { echo "No password on stdin." >&2; exit 64; }

  mkdir -p "$DIR"
  chmod 700 "$DIR"
  # The database password is made once; the rest is rewritten each time, so
  # a new image or password takes effect.
  DB_PASSWORD=$(sed -n 's/^DB_PASSWORD=//p' "$DIR/.env" 2>/dev/null || true)
  [ -n "$DB_PASSWORD" ] || DB_PASSWORD=$(openssl rand -hex 24)
  HASH=$(printf '%s' "$PASSWORD" | openssl passwd -apr1 -stdin)
  umask 077
  cat >"$DIR/.env" <<EOF
DB_PASSWORD=$DB_PASSWORD
IMAGE_TAG=$TAG
PREVIEW_NAME=$NAME
PREVIEW_HOST=$HOST
# Single quotes: the hash contains \$, which compose would otherwise read as variables.
PREVIEW_BASIC_AUTH='preview:$HASH'
EOF

  compose pull --quiet wordpress
  # -V recreates the anonymous /var/www/html volume, so the new image's theme
  # and plugins are used. The database and uploads are kept.
  compose up -d -V --wait --remove-orphans wordpress db

  # The WordPress container writes wp-config.php as it starts.
  tries=0
  until compose exec -T wordpress test -f /var/www/html/wp-config.php; do
    tries=$((tries + 1))
    [ $tries -lt 30 ] || { echo "wp-config.php never appeared." >&2; exit 1; }
    sleep 1
  done

  if ! wp core is-installed >/dev/null 2>&1; then
    echo "Installing WordPress for PR #$NUMBER."
    wp core install --url="https://$HOST" --title="Twilight of Steel (PR #$NUMBER)" \
      --admin_user=admin --admin_password="$PASSWORD" \
      --admin_email="admin@$DOMAIN" --skip-email
    wp option update blog_public 0
    wp rewrite structure '/%postname%/'
    wp theme activate twilight-of-steel
    wp plugin activate twilight-of-steel-core
    wp twilight seed
  else
    # Keep the admin's password in step with the secret.
    wp user update admin --user_pass="$PASSWORD" --skip-email >/dev/null
  fi

  remove_images "$TAG"
  echo "Preview ready: https://$HOST"
  ;;

down)
  if [ -f "$DIR/.env" ]; then
    compose --profile tools down -v --remove-orphans
  fi
  rm -rf "$DIR"
  remove_images
  echo "Preview for PR #$NUMBER removed."
  ;;

*)
  usage
  ;;
esac
