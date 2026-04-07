import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE_GAME_FILE = ROOT / "nl_50k.txt"
MANUAL_EXCLUDE_FILE = ROOT / "spelwoorden-uitsluiten.txt"
SUSPECT_OUTPUT_FILE = ROOT / "spelwoorden-verdacht.txt"
OUTPUT_FILE = ROOT / "lingo-woorden.json"
TARGET_LENGTHS = {5, 6, 7, 8, 10}
VALID_WORD_RE = re.compile(r"^[a-z]+$")
GAME_VOWELS = set("aeiou")
GAME_INFLECTION_SUFFIXES = ("eren", "heden", "ten", "den")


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


def extract_word_from_line(raw_line: str, *, strict_lowercase: bool = False) -> str:
    tokens = raw_line.strip().split()
    for token in tokens:
        if strict_lowercase:
            if VALID_WORD_RE.fullmatch(token):
                return token
            continue
        normalized = token.lower()
        if VALID_WORD_RE.fullmatch(normalized):
            return normalized
    return ""


def game_filter_reason(word: str) -> str | None:
    if not any(char in GAME_VOWELS for char in word):
        return "noVowel"
    if word.endswith("en") and len(word) >= 7:
        return "likelyInflection"
    if any(word.endswith(suffix) and len(word) - len(suffix) >= 4 for suffix in GAME_INFLECTION_SUFFIXES):
        return "likelyInflection"
    if word.endswith("s") and len(word) >= 7:
        return "likelyPlural"
    return None


def load_word_set(file_path: Path) -> set[str]:
    if not file_path.exists():
        return set()

    loaded: set[str] = set()
    with file_path.open("r", encoding="utf-8") as handle:
        for raw_line in handle:
            word = extract_word_from_line(raw_line, strict_lowercase=False)
            if word:
                loaded.add(word)
    return loaded


def parse_file(
    file_path: Path,
    *,
    only_target_lengths: bool,
    allowed_lengths: set[int] | None = None,
    strict_lowercase_tokens: bool = False,
) -> tuple[dict[int, set[str]], int, int]:
    words_by_length: dict[int, set[str]] = {}
    total_lines = 0
    rejected = 0

    if not file_path.exists():
        return words_by_length, total_lines, rejected

    with file_path.open("r", encoding="utf-8") as handle:
        for raw_line in handle:
            total_lines += 1
            word = extract_word_from_line(raw_line, strict_lowercase=strict_lowercase_tokens)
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


def split_suspect_words(words_by_length: dict[int, set[str]]) -> tuple[dict[int, set[str]], dict[str, int], set[str]]:
    clean_by_length: dict[int, set[str]] = {length: set() for length in words_by_length}
    suspect_by_reason: dict[str, int] = {}
    suspect_words: set[str] = set()

    for length, words in words_by_length.items():
        for word in words:
            reason = game_filter_reason(word)
            if reason is None:
                clean_by_length[length].add(word)
                continue
            suspect_words.add(word)
            suspect_by_reason[reason] = suspect_by_reason.get(reason, 0) + 1

    clean_by_length = {length: words for length, words in clean_by_length.items() if words}
    return clean_by_length, suspect_by_reason, suspect_words


def remove_manual_exclusions(words_by_length: dict[int, set[str]], exclusions: set[str]) -> tuple[dict[int, set[str]], int]:
    if not exclusions:
        return words_by_length, 0

    kept_by_length: dict[int, set[str]] = {}
    removed = 0
    for length, words in words_by_length.items():
        kept = words - exclusions
        removed += len(words) - len(kept)
        if kept:
            kept_by_length[length] = kept

    return kept_by_length, removed


def write_unique_word_file(file_path: Path, words: set[str]) -> None:
    with file_path.open("w", encoding="utf-8") as handle:
        for word in sorted(words):
            handle.write(f"{word}\n")


def main() -> None:
    if not SOURCE_GAME_FILE.exists():
        raise FileNotFoundError(
            "Benodigd bronbestand ontbreekt. Verwacht: nl_50k.txt"
        )

    validation_words, validation_lines, validation_rejected = parse_file(
        SOURCE_GAME_FILE,
        only_target_lengths=True,
        strict_lowercase_tokens=False,
    )
    game_candidates, game_suspect_stats, suspect_words = split_suspect_words(validation_words)
    manual_exclusions = load_word_set(MANUAL_EXCLUDE_FILE)
    game_words, manually_removed = remove_manual_exclusions(game_candidates, manual_exclusions)

    write_unique_word_file(SUSPECT_OUTPUT_FILE, suspect_words)

    payload = {
        "sources": {
            "dictionary": [SOURCE_GAME_FILE.name],
            "gameSelection": SOURCE_GAME_FILE.name,
            "manualExclusions": MANUAL_EXCLUDE_FILE.name,
            "suspectWords": SUSPECT_OUTPUT_FILE.name,
        },
        "rule": {
            "dictionary": "alle 5/6/7/8/10-letterwoorden uit nl_50k.txt; case-insensitief; alleen a-z; 'ij' telt als 1 letter",
            "gameSelection": "spelwoorden = nl_50k zonder verdachte woorden (naar aparte lijst) en zonder handmatige uitsluitwoorden",
        },
        "dictionaryWordsByLength": {str(length): sorted(words) for length, words in sorted(validation_words.items())},
        "gameWordsByLength": {str(length): sorted(words) for length, words in sorted(game_words.items())},
        "stats": {
            "dictionary": {
                "totalLines": validation_lines,
                "rejected": validation_rejected,
                "accepted": sum(len(words) for words in validation_words.values()),
            },
            "gameSelection": {
                "suspectCount": len(suspect_words),
                "suspectByHeuristics": game_suspect_stats,
                "manuallyExcluded": manually_removed,
                "accepted": sum(len(words) for words in game_words.values()),
            },
        },
    }

    with OUTPUT_FILE.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)

    print(f"Woordenbestand gemaakt: {OUTPUT_FILE}")
    print("Woordenboek (validatie):")
    for length in sorted(validation_words):
        print(f"- {length} letters: {len(validation_words[length])}")
    print("Spelwoorden (selectie):")
    for length in sorted(game_words):
        print(f"- {length} letters: {len(game_words[length])}")
    print(f"Verdachte woorden weggeschreven naar: {SUSPECT_OUTPUT_FILE}")
    print(f"Handmatig uitgesloten spelwoorden: {manually_removed}")


if __name__ == "__main__":
    main()
