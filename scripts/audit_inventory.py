#!/usr/bin/env python3
"""Повторяемая локальная инвентаризация каталога монет.

Запуск из корня репозитория:
    python3 scripts/audit_inventory.py

Скрипт ничего не изменяет. Он проверяет структуру JSON, ID, страницы,
локальные изображения и расхождения поисковых индексов.
"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def load_json(relative_path: str):
    with (ROOT / relative_path).open("r", encoding="utf-8") as file:
        return json.load(file)


def records(document):
    value = document.get("coins", [])
    if not isinstance(value, list):
        raise ValueError("Ожидался массив coins")
    return value


def main():
    catalog = load_json("data/catalog.json")
    search = load_json("data/search.json")
    search_extra = load_json("data/search-extra.json")

    coins = catalog.get("coins", [])
    if not isinstance(coins, list):
        raise ValueError("В data/catalog.json отсутствует массив coins")

    catalog_ids_list = [coin.get("id") for coin in coins]
    catalog_ids = set(catalog_ids_list)
    search_records = records(search)
    extra_records = records(search_extra)
    search_ids_list = [item.get("id") for item in search_records]
    extra_ids_list = [item.get("id") for item in extra_records]
    search_ids = set(search_ids_list)
    extra_ids = set(extra_ids_list)
    combined_search_ids = search_ids | extra_ids

    tree_paths = {
        path.relative_to(ROOT).as_posix()
        for path in ROOT.rglob("*")
        if path.is_file()
    }
    page_ids = {
        path.split("/")[1]
        for path in tree_paths
        if path.startswith("coin/") and path.endswith("/index.html")
        and len(path.split("/")) == 3
    }

    period_stats = {}
    all_image_counts = Counter()
    missing_local_images = []
    missing_image_ids = []
    placeholder_ids = []

    for period in ("imperia", "sssr", "rf"):
        rows = [coin for coin in coins if coin.get("p") == period]
        image_counts = Counter()
        for coin in rows:
            image = coin.get("i") or ""
            if not image:
                missing_image_ids.append(coin.get("id"))
                continue
            if "placeholder" in image.lower():
                placeholder_ids.append(coin.get("id"))
            if image.startswith(("http://", "https://")):
                continue
            image = image.lstrip("/")
            image_counts[image] += 1
            all_image_counts[image] += 1
            if not (ROOT / image).is_file():
                missing_local_images.append({
                    "id": coin.get("id"),
                    "image": image,
                })

        repeated = {path: count for path, count in image_counts.items() if count > 1}
        period_stats[period] = {
            "cards": len(rows),
            "variants": sum(len(coin.get("v") or []) for coin in rows),
            "empty_image": sum(not coin.get("i") for coin in rows),
            "placeholder_image": sum(
                "placeholder" in (coin.get("i") or "").lower() for coin in rows
            ),
            "repeated_image_paths": len(repeated),
            "cards_on_repeated_paths": sum(repeated.values()),
        }

    active_pages_missing = sorted(catalog_ids - page_ids)
    pages_without_catalog = sorted(page_ids - catalog_ids)
    search_without_catalog = sorted(search_ids - catalog_ids)
    catalog_missing_from_search = sorted(catalog_ids - search_ids)
    combined_outside_catalog = sorted(combined_search_ids - catalog_ids)
    combined_outside_catalog_without_page = sorted(
        set(combined_outside_catalog) - page_ids
    )

    result = {
        "catalog": {
            "cards": len(coins),
            "unique_ids": len(catalog_ids),
            "duplicate_ids": len(catalog_ids_list) - len(catalog_ids),
            "variants": sum(len(coin.get("v") or []) for coin in coins),
            "categories": len(catalog.get("categories", [])),
        },
        "pages": {
            "coin_pages": len(page_ids),
            "active_cards_without_page": len(active_pages_missing),
            "pages_without_active_catalog_card": len(pages_without_catalog),
        },
        "images": {
            "empty_fields": len(missing_image_ids),
            "placeholder_fields": len(placeholder_ids),
            "missing_local_files": len(missing_local_images),
            "repeated_paths_total": sum(
                1 for count in all_image_counts.values() if count > 1
            ),
            "cards_on_repeated_paths_total": sum(
                count for count in all_image_counts.values() if count > 1
            ),
            "by_period": period_stats,
        },
        "search": {
            "main_declared_total": search.get("total"),
            "main_records": len(search_records),
            "main_unique_ids": len(search_ids),
            "main_ids_not_in_catalog": len(search_without_catalog),
            "catalog_ids_missing_from_main": len(catalog_missing_from_search),
            "extra_declared_total": search_extra.get("total"),
            "extra_records": len(extra_records),
            "extra_unique_ids": len(extra_ids),
            "extra_ids_not_in_catalog": len(extra_ids - catalog_ids),
            "extra_ids_not_in_main": len(extra_ids - search_ids),
            "combined_unique_ids": len(combined_search_ids),
            "active_catalog_ids_missing_from_combined": len(catalog_ids - combined_search_ids),
            "combined_ids_not_in_catalog": len(combined_outside_catalog),
            "combined_ids_not_in_catalog_without_page": len(combined_outside_catalog_without_page),
        },
        "details": {
            "active_pages_missing": active_pages_missing,
            "pages_without_catalog_card": pages_without_catalog,
            "main_search_ids_not_in_catalog": search_without_catalog,
            "catalog_ids_missing_from_main_search": catalog_missing_from_search,
            "combined_ids_not_in_catalog": combined_outside_catalog,
            "combined_ids_not_in_catalog_without_page": combined_outside_catalog_without_page,
            "missing_image_ids": missing_image_ids,
            "placeholder_image_ids": placeholder_ids,
            "missing_local_images": missing_local_images,
        },
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
