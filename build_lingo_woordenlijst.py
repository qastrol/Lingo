import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE_FILE = ROOT / "basiswoorden-gekeurd.txt"
OUTPUT_FILE = ROOT / "lingo-woorden.json"
TARGET_LENGTHS = {5, 6, 7, 8, 10}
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


def main() -> None:
    if not SOURCE_FILE.exists():
        raise FileNotFoundError(f"Bronbestand niet gevonden: {SOURCE_FILE}")

    words_by_length: dict[int, set[str]] = {length: set() for length in TARGET_LENGTHS}
    total_lines = 0
    rejected = 0

    with SOURCE_FILE.open("r", encoding="utf-8") as handle:
        for raw_line in handle:
            total_lines += 1
            word = raw_line.strip()
            if not word:
                continue
            if not VALID_WORD_RE.fullmatch(word):
                rejected += 1
                continue
            length = lingo_len(word)
            if length in words_by_length:
                words_by_length[length].add(word)

    payload = {
        "source": SOURCE_FILE.name,
        "rule": "alleen kleine letters a-z; 'ij' telt als 1 letter",
        "wordsByLength": {str(length): sorted(words_by_length[length]) for length in sorted(words_by_length)},
        "stats": {
            "totalLines": total_lines,
            "rejectedNonLowercaseOrSpecial": rejected,
            "accepted": sum(len(words) for words in words_by_length.values()),
        },
    }

    with OUTPUT_FILE.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)

    print(f"Woordenbestand gemaakt: {OUTPUT_FILE}")
    for length in sorted(words_by_length):
        print(f"- {length} letters: {len(words_by_length[length])}")


if __name__ == "__main__":
    main()
