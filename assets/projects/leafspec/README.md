# Herbicide Injury Analysis

[LeafSpec undergraduate research at Purdue University](https://jingboyue.com/projects/#leafspec)

Can a model describe the visible injury on a leaf and identify the herbicide’s site of action? The project assessed these questions separately. Four multimodal models were evaluated on 89 treated waterhemp leaf images spanning six herbicides. Two reviewers scored symptom descriptions in 267 reports from three models.

![Reference leaves, magnified regions of a test leaf and evaluation tasks](workflow.webp)

The reference panel includes an untreated control and five herbicide treatments. The treatment shown by the test leaf is absent from the panel. The magnified regions illustrate visual features selected for this overview. They do not represent model attention.

## Two-image example

[compare_leaves.py](compare_leaves.py) demonstrates the direct two-image input used in a prototype. It sends a labeled reference panel first and an unlabeled test image second. The example uses a short illustrative prompt and does not reproduce the study’s experiments or calculate benchmark scores.

Supply your own JPEG or PNG images. With Python 3.9 or later, prepare the request locally using only the standard library.

```sh
python3 compare_leaves.py references.png test.jpg
```

To request a comparison, start a local Ollama server with a compatible vision model installed. The default model is `qwen3-vl:8b`. Use `--model` to select another installed vision model.

```sh
python3 compare_leaves.py references.png test.jpg --run
```

The script prints the model response. Keep the test label out of the inputs and compare the model's observations against the known treatment separately.

## Scope

The [MIT license](LICENSE) applies only to `compare_leaves.py`. The photographs, animation and accompanying text are excluded.
