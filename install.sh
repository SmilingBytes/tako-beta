#!/bin/sh
# Installs the Tako beta on Linux or macOS, for people who were given a token:
#   curl -fsSL https://raw.githubusercontent.com/smilingbytes/tako-beta/HEAD/install.sh | TAKO_TOKEN=your-token sh
# It needs no root. It leaves the token where Tako finds it, and Tako updates itself from then on.
set -eu

say() { printf '%s\n' "$*"; }
fail() {
    printf '%s\n' "$*" >&2
    exit 1
}
hex() { sed 's/^.* //'; }
derive() { printf 'tako-beta %s\n%s\n%s' "$1" "$salt" "$token" | openssl dgst -sha256 | hex; }
get() { curl -fsSL --retry 3 -o "$2" "$1" || fail "Can't download $1. Check your connection and try again."; }

# The script's own new folder under the system's temporary one, and the disk image in it.
clean() {
    [ -z "${disk:-}" ] || hdiutil detach -quiet "$disk" || true
    rm -rf -- "${tmp:?}"
}

# All of it is in a function, so a download that breaks off runs nothing.
main() {
    token=$(printf '%s' "${TAKO_TOKEN:-}" | tr -d ' \r\n')
    # Tako gives its agents a variable of the same name: with this one set, `tako` would take
    # itself for an agent.
    unset TAKO_TOKEN TAKO_SESSION_ID
    [ -n "$token" ] || fail "Put the token you were given before sh: ... | TAKO_TOKEN=your-token sh"
    for tool in curl openssl tar; do
        command -v "$tool" >/dev/null 2>&1 || fail "This needs $tool. Install it, then try again."
    done

    case "$(uname -s) $(uname -m)" in
        "Linux x86_64") system=linux-x86_64 ;;
        "Darwin "*) system=macos ;;
        *) fail "There is no Tako beta for $(uname -s) on $(uname -m) yet." ;;
    esac
    if [ "$system" = linux-x86_64 ] && [ -e /usr/lib/tako/takod ]; then
        fail "An older Tako is installed as a package. Remove it first: tako daemon stop; sudo apt remove tako"
    fi

    from=${TAKO_BETA_URL:-https://github.com/smilingbytes/tako-beta/releases}
    tmp=$(mktemp -d)
    trap clean EXIT
    trap 'exit 1' HUP INT TERM
    get "$from/latest/download/manifest.txt" "$tmp/manifest.txt"
    [ "$(sed -n 1p "$tmp/manifest.txt")" = "tako-beta 1" ] ||
        fail "This install script is too old for the newest beta. Copy the command from the beta's page again."
    version=$(sed -n 's/^version //p' "$tmp/manifest.txt")
    # shellcheck disable=SC2046 # the line is split into its fields on purpose
    set -- $(grep "^file $system " "$tmp/manifest.txt" || true)
    [ $# -eq 8 ] || fail "The beta's list of files is damaged. Please report it."
    name=$3 salt=$4 iv=$5 sum=$6 mac=$7 check=$8
    case $version$name in
        *[!0-9A-Za-z._-]*) fail "The beta's list of files is damaged. Please report it." ;;
    esac
    [ "$(derive check)" = "$check" ] ||
        fail "This token doesn't open Tako $version. Check that you copied all of it, or ask for the current one."

    say "Downloading Tako $version"
    get "$from/download/v$version/$name.enc" "$tmp/$name.enc"
    [ "$(openssl dgst -sha256 <"$tmp/$name.enc" | hex)" = "$sum" ] ||
        fail "The download is damaged. Please try again."
    [ "$({ printf 'tako-beta 1\n%s\n%s\n%s\n' "$name" "$salt" "$iv" && cat "$tmp/$name.enc"; } |
        openssl dgst -sha256 -hmac "$(derive authenticate)" | hex)" = "$mac" ] ||
        fail "The file isn't the one that was published. Nothing was installed. Please report it."
    openssl enc -d -aes-256-cbc -K "$(derive encrypt)" -iv "$iv" -in "$tmp/$name.enc" -out "$tmp/$name" ||
        fail "Can't unlock the download. Nothing was installed."

    keep_token
    if [ "$system" = macos ]; then
        install_mac
    else
        tar -xzf "$tmp/$name" -C "$tmp"
        sh "$tmp/${name%.tar.gz}/install.sh" </dev/null
    fi
}

# In Tako's own folder, for this user only, to open later updates with.
keep_token() {
    if [ -n "${TAKO_HOME:-}" ]; then
        data=$TAKO_HOME
    elif [ "$system" = macos ]; then
        data="$HOME/Library/Application Support/Tako"
    else
        data="${XDG_DATA_HOME:-"$HOME/.local/share"}/tako"
    fi
    (
        umask 077
        mkdir -p "$data"
        printf '%s' "$token" >"$data/invite.token"
    )
    chmod 600 "$data/invite.token"
}

install_mac() {
    apps=/Applications
    [ -w "$apps" ] || apps="$HOME/Applications"
    mkdir -p "$apps"
    disk="$tmp/disk"
    mkdir "$disk"
    hdiutil attach -quiet -nobrowse -readonly -mountpoint "$disk" "$tmp/$name" </dev/null
    cp -R "$disk/Tako.app" "$tmp/Tako.app"
    # takod keeps running when the window is closed, and an update needs the new one.
    if [ -x "$apps/Tako.app/Contents/MacOS/tako" ]; then
        "$apps/Tako.app/Contents/MacOS/tako" daemon stop </dev/null || true
    fi
    # The old one goes to the temporary folder, and is back if the new one can't be put there.
    [ ! -e "$apps/Tako.app" ] || mv "$apps/Tako.app" "$tmp/old.app"
    if ! mv "$tmp/Tako.app" "$apps/Tako.app"; then
        [ ! -e "$tmp/old.app" ] || mv "$tmp/old.app" "$apps/Tako.app"
        fail "Can't write to $apps. Nothing was installed."
    fi
    say "Tako $version is in $apps. Open it from there or with Spotlight."
}

main
