"""Tidy a CSV file: trim spaces in every cell, drop empty rows, write a clean copy. A made-up example for the preview."""
import csv
import sys


def tidy(rows):
    for row in rows:
        cells = [cell.strip() for cell in row]
        if any(cells):
            yield cells


def main(source, target):
    with open(source, newline="", encoding="utf-8") as fin, open(target, "w", newline="", encoding="utf-8") as fout:
        csv.writer(fout).writerows(tidy(csv.reader(fin)))  # a long line on purpose, so the preview shows how code scrolls sideways


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: python3 tidy_csv.py input.csv clean.csv")
    main(sys.argv[1], sys.argv[2])
