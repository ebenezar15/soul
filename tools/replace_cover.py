"""Swap page 1 of a workbook PDF for a separately rendered cover.

Chromium can shrink a margin-free first page in very long print documents, so
tools/build_pdfs.js renders the cover on its own and this replaces it in place,
keeping page numbers and bookmarks. Usage: python3 replace_cover.py BOOK.pdf COVER.pdf
"""
import sys
from pypdf import PdfReader, PdfWriter

book, cover = sys.argv[1], sys.argv[2]
writer = PdfWriter(clone_from=book)
writer.insert_page(PdfReader(cover).pages[0], 0)
writer.remove_page(1)
with open(book, "wb") as fh:
    writer.write(fh)
