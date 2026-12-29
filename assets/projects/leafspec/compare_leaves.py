# SPDX-License-Identifier: MIT
"""Compare a labeled reference panel and a test leaf with a local vision model."""

import argparse
import base64
import json
from pathlib import Path
from urllib.error import URLError
from urllib.request import ProxyHandler, Request, build_opener

ENDPOINT = "http://127.0.0.1:11434/api/generate"
PROMPT = (
    "Image 1 is a panel of labeled reference leaves. Image 2 is one test leaf. "
    "Describe visible color and texture in the test leaf. Compare them with the "
    "references and identify any important differences. If the visual evidence "
    "is inconclusive, say so. Keep observations separate from interpretation."
)


def image_data(path):
    raw = path.read_bytes()
    if not raw.startswith((b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n")):
        raise ValueError(f"Expected a PNG or JPEG file at {path}")
    return base64.b64encode(raw).decode("ascii")


def make_request(reference, test, model):
    images = [image_data(reference), image_data(test)]
    if images[0] == images[1]:
        raise ValueError("Choose different images for the reference and test inputs.")
    return {
        "model": model,
        "prompt": PROMPT,
        "images": images,
        "stream": False,
        "options": {"temperature": 0.2},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path, help="Labeled reference panel")
    parser.add_argument("test", type=Path, help="Test leaf without a treatment label")
    parser.add_argument("--model", default="qwen3-vl:8b")
    parser.add_argument("--run", action="store_true", help="Send both images to local Ollama")
    args = parser.parse_args()
    try:
        payload = make_request(args.reference, args.test, args.model)
        if not args.run:
            print(f"Prepared two images for {args.model}. No request sent.")
            return
        req = Request(ENDPOINT, data=json.dumps(payload).encode(),
                      headers={"Content-Type": "application/json"})
        with build_opener(ProxyHandler({})).open(req, timeout=180) as response:
            result = json.load(response)
        if not isinstance(result, dict) or not result.get("response"):
            parser.error("No response text returned by the local model.")
        print(result["response"])
    except (OSError, URLError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
