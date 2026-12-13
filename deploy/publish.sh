#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 || ! $1 =~ ^[[:alnum:]_][[:alnum:]_.@-]*$ ]]; then
  printf 'Укажите SSH-алиас или пользователь@хост: %s matrixone\n' "$0" >&2
  exit 2
fi

server=$1
root=/var/www/matrixone
repo_dir=$(cd -- "$(dirname -- "$0")/.." && pwd)
dist="$repo_dir/dist"

if [[ ! -f "$dist/index.html" || ! -f "$dist/404.html" || ! -d "$dist/_astro" ]]; then
  printf 'Сначала соберите сайт в dist/.\n' >&2
  exit 1
fi

release=$(ssh -T -o BatchMode=yes "$server" 'set -eu
  test "$(id -un)" = matrixone-deploy
  umask 022
  mkdir -p /var/www/matrixone/releases /var/www/matrixone/assets &&
  mktemp -d /var/www/matrixone/releases/build.XXXXXXXX')
if [[ ! $release =~ ^/var/www/matrixone/releases/build\.[[:alnum:]]{8}$ ]]; then
  printf 'Сервер вернул неожиданный путь каталога релиза.\n' >&2
  exit 1
fi

# Хешированные файлы остаются доступны для HTML, открытого до обновления.
rsync -rt --ignore-existing -e 'ssh -o BatchMode=yes' -- "$dist/_astro/" "$server:$root/assets/"
rsync -rt --exclude='/_astro/' -e 'ssh -o BatchMode=yes' -- "$dist/" "$server:$release/"

ssh -T -o BatchMode=yes "$server" "set -euo pipefail
  test -f '$release/index.html'
  test -f '$release/404.html'
  chmod 755 '$release'
  ln -s '$root/assets' '$release/_astro'
  previous=\$(readlink '$root/current')
  ln -s '$release' '$release/.current'
  mv -Tf '$release/.current' '$root/current'
  if ! curl -fsSL --max-time 8 --resolve matrixone.ru:80:127.0.0.1 --resolve matrixone.ru:443:127.0.0.1 http://matrixone.ru/ | cmp -s '$release/index.html' -; then
    ln -s \"\$previous\" '$release/.rollback'
    mv -Tf '$release/.rollback' '$root/current'
    printf 'Проверка MatrixOne не прошла. Вернули предыдущий релиз.\\n' >&2
    exit 1
  fi
  printf 'Опубликован релиз %s\\n' '$release'
  printf 'Предыдущий релиз %s\\n' \"\$previous\""
