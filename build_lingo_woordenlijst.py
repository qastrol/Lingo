import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE_BASIS_FILE = ROOT / "basiswoorden-gekeurd.txt"
SOURCE_FULL_FILE = ROOT / "nl_full.txt"
SOURCE_GAME_FILE = ROOT / "nl_50k.txt"
OUTPUT_FILE = ROOT / "lingo-woorden.json"
TARGET_LENGTHS = {5, 6, 7, 8, 10}
VALIDATION_LENGTHS = {5, 6, 7, 8}
VALID_WORD_RE = re.compile(r"^[a-z]+$")


def lingo_len(word: str) -> int:
    index = 0
    count = 0
    while index < len(word):
        if index + 1 < len(word) and word[index:index + 2] == "ij":
            count += 1
            index += 2
            continue
        count += 1
        index += 1
    return count


def extract_word_from_line(raw_line: str) -> str:
    tokens = raw_line.strip().lower().split()
    for token in tokens:
        if VALID_WORD_RE.fullmatch(token):
            return token
    return ""


def parse_file(file_path: Path, *, only_target_lengths: bool, allowed_lengths: set[int] | None = None) -> tuple[dict[int, set[str]], int, int]:
    words_by_length: dict[int, set[str]] = {}
    total_lines = 0
    rejected = 0

    if not file_path.exists():
        return words_by_length, total_lines, rejected

    with file_path.open("r", encoding="utf-8") as handle:
        for raw_line in handle:
            total_lines += 1
            word = extract_word_from_line(raw_line)
            if not word:
                rejected += 1
                continue
            length = lingo_len(word)
            if only_target_lengths and length not in TARGET_LENGTHS:
                continue
            if allowed_lengths is not None and length not in allowed_lengths:
                continue
            words_by_length.setdefault(length, set()).add(word)

    return words_by_length, total_lines, rejected


def merge_grouped(*groups: dict[int, set[str]]) -> dict[int, set[str]]:
    merged: dict[int, set[str]] = {}
    for group in groups:
        for length, words in group.items():
            merged.setdefault(length, set()).update(words)
    return merged


def main() -> None:
    if not SOURCE_FULL_FILE.exists() or not SOURCE_GAME_FILE.exists() or not SOURCE_BASIS_FILE.exists():
        raise FileNotFoundError(
            "Benodigde bronbestanden ontbreken. Verwacht: nl_full.txt, nl_50k.txt en basiswoorden-gekeurd.txt"
        )

    full_words, full_lines, full_rejected = parse_file(
        SOURCE_FULL_FILE,
        only_target_lengths=False,
        allowed_lengths=VALIDATION_LENGTHS,
    )
    basis_words, basis_lines, basis_rejected = parse_file(
        SOURCE_BASIS_FILE,
        only_target_lengths=False,
        allowed_lengths=VALIDATION_LENGTHS,
    )
    game_words, game_lines, game_rejected = parse_file(SOURCE_GAME_FILE, only_target_lengths=True)
    dictionary_words = merge_grouped(full_words, basis_words)

    payload = {
        "sources": {
            "dictionary": [SOURCE_FULL_FILE.name, SOURCE_BASIS_FILE.name],
            "gameSelection": SOURCE_GAME_FILE.name,
        },
        "rule": "eerste geldige lowercase token per regel; alleen a-z; 'ij' telt als 1 letter",
        "dictionaryWordsByLength": {str(length): sorted(words) for length, words in sorted(dictionary_words.items())},
        "gameWordsByLength": {str(length): sorted(words) for length, words in sorted(game_words.items())},
        "stats": {
            "dictionary": {
                "totalLines": full_lines + basis_lines,
                "rejected": full_rejected + basis_rejected,
                "accepted": sum(len(words) for words in dictionary_words.values()),
            },
            "gameSelection": {
                "totalLines": game_lines,
                "rejected": game_rejected,
                "accepted": sum(len(words) for words in game_words.values()),
            },
        },
    }

    with OUTPUT_FILE.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)

    print(f"Woordenbestand gemaakt: {OUTPUT_FILE}")
    print("Woordenboek (validatie):")
    for length in sorted(dictionary_words):
        print(f"- {length} letters: {len(dictionary_words[length])}")
    print("Spelwoorden (selectie):")
    for length in sorted(game_words):
        print(f"- {length} letters: {len(game_words[length])}")


if __name__ == "__main__":
    main()
