'use strict';

// Gera o script Bash que sintetiza os resultados no Mac.
function shellQuote(value) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
}

function audioScript(people) {
  const commands = [
    '#!/bin/bash',
    'set -eu',
    "voice=$(/usr/bin/say -v '?' | /usr/bin/awk '/[[:space:]]pt_BR[[:space:]]+#/ { sub(/[[:space:]]+pt_BR[[:space:]]+#.*/, \"\"); if (tolower($0) ~ /^luciana([[:space:]]|$)/) { preferred=$0; exit } if (first == \"\") first=$0 } END { if (preferred == \"\") preferred=first; print preferred }')",
    'if [ -z "$voice" ]; then',
    '  printf "%s\\n" "Nenhuma voz de Português (Brasil) encontrada. Baixe uma voz brasileira nos Ajustes do Sistema e rode este script novamente." >&2',
    '  exit 1',
    'fi',
    'output="$(mktemp -d "$HOME/Downloads/Amigo-Secreto-Audios.XXXXXX")"',
    'work="$(mktemp -d)"',
    'trap \'rm -rf -- "$work"\' EXIT'
  ];
  people.forEach((person, index) => {
    const name = person.name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').slice(0, 70);
    const filename = `Para-${name}-${index + 1}.m4a`;
    const speech = `Oi, ${person.name}! No sorteio de amigo secreto, você tirou ${person.recipient}. Guarde o segredo até lá!`;
    commands.push(
      `printf '%s' ${shellQuote(speech)} > "$work/mensagem.txt"`,
      '/usr/bin/say -v "$voice" -f "$work/mensagem.txt" -o "$work/voz.aiff"',
      `/usr/bin/afconvert -f m4af -d aac "$work/voz.aiff" "$output"/${shellQuote(filename)}`,
      'rm -- "$work/voz.aiff"'
    );
  });
  commands.push('/usr/bin/open "$output"');
  return commands.join('\n') + '\n';
}

if (typeof module !== 'undefined') module.exports = {audioScript};
