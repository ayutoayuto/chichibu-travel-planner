# -*- coding: utf-8 -*-
"""Synthetic review data, never included in real review statistics."""
from pathlib import Path
from functools import lru_cache
import json

@lru_cache(maxsize=1)
def _load_demo_reviews():
    path = Path(__file__).resolve().parent / 'data' / 'demo_reviews.json'
    if not path.is_file():
        return {}
    return json.loads(path.read_text(encoding='utf-8'))

def demo_review_payload(facility_type, facility_name):
    return _load_demo_reviews().get(facility_type + '|' + facility_name, {'count':0,'average_rating':0,'reviews':[]})
