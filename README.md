# jingboyue.com

Personal academic website of **Jingbo (Jackie) Yue**, graduate researcher in the Video and Image Processing Laboratory (VIPER) at Purdue University. I study visual measurement and compositional reasoning in vision-language models.

[Website](https://jingboyue.com/) · [Publications](https://jingboyue.com/#publications) · [Research](https://jingboyue.com/#research) · [Projects](https://jingboyue.com/projects/) · [CV](https://jingboyue.com/cv.html)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/home-dark.webp">
  <img src="assets/readme/home-light.webp" alt="Homepage with a ridgeline drawing under the introduction. A small crab hides behind a hill, and a detection box reads: crab, 52% visible.">
</picture>

## Why there are crabs

My research asks how a model can check a prediction when only part of the evidence is visible. The site acts out that question in two places.

**On the ridgeline**, a crab hides behind the hills. A detection box reports how much of it can be seen. The number is measured from the drawing: the script tests points inside the crab's outline against the hills in front of it.

**In the footer**, two crabs play badminton on a court drawn to scale, and three short demos run on top of the game.

![The footer demo. A screen hides part of the shuttle's flight while the estimate carries on. Then the visitor calls a shuttle that lands beside the line, and a closer look settles the call.](assets/readme/second-look-demo.gif)

| Demo | What happens | Related research |
| --- | --- | --- |
| **Predict the landing** | The flight is fitted to noisy sightings. The 13.40 m court sets the scale, and the range tightens as evidence arrives. | [Visual measurement and spatial reasoning](https://jingboyue.com/#spatial-reasoning) |
| **Block the view** | A screen hides part of the flight. The estimate carries on and states its uncertainty. | [Visual measurement and spatial reasoning](https://jingboyue.com/#spatial-reasoning) |
| **Call the line** | You call it in or out. A first look gives its own call and confidence, and a closer look settles it. | [Verifying visual evidence](https://jingboyue.com/#visual-evidence) |

These are illustrations. They simulate the questions I study and do not run the models or data from my papers.

### How the demos work

Everything is computed in the browser while you watch.

- **Flight.** Gravity plus drag that grows with the square of speed, with a terminal speed of 6.8 m/s as measured by Peastrel, Lynch and Armenti [1].
- **Estimate.** A damped least-squares fit recovers the launch position and velocity from sightings with a 0.3 m error. The uncertainty of the fit is carried through to the landing point and shown as a 95% range.
- **Line calls.** A first look measures the distance to the line with a 6 cm error, a second look with 0.8 cm. The second look is used only when the first is less than 95% sure.

To repeat 100,000 simulated close calls, open the browser console on [jingboyue.com](https://jingboyue.com/) and enter:

```js
flight.trial(100000)
```

In one run, the first look alone was right 92.1% of the time. Looking again at the 32.7% of calls it was unsure about raised that to 98.7%. The numbers vary slightly between runs because every call is random.

## Design

- **Ink and ice.** A quiet two-tone palette in light and dark. Red is kept for the seal and the annotations, and gold for accepted papers, my name and project labels.
- **Type.** Newsreader for headings and DM Sans for text.
- **The seal.** 岳 (Yue) is my family name. The character is traced from the calligraphy of Yan Zhenqing (709–785).
- **The mountains.** The name also means a high mountain. One set of peaks draws both the ridgeline on the homepage and the contour map in the footer.
- **The snowflake button** turns the snow, the crabs and the demos off, and the choice is remembered. Animation also stops when the visitor's system asks for reduced motion.

The site is plain HTML, CSS and JavaScript on GitHub Pages, written for this site, without a framework, template or analytics.

## Rights

**© 2026–2027 Jingbo Yue. All rights reserved.** See [LICENSE](LICENSE).

This is a personal website, not a template. You are welcome to visit it, read how it works and link to it. Please do not copy, adapt or redeploy it. That covers the code, the page design, the seal, the crabs and other illustrations, the text, the photographs, and the research and project material.

If you would like to use something, write to [jyue.scholar@gmail.com](mailto:jyue.scholar@gmail.com) and ask first.

Some parts belong to others or have their own terms:

- `compare_leaves.py` in [`assets/projects/leafspec/`](assets/projects/leafspec) is under the [MIT License](assets/projects/leafspec/LICENSE). The images and text beside it are not.
- DM Sans and Newsreader are under the SIL Open Font License ([DM Sans](assets/fonts/OFL.txt), [Newsreader](assets/fonts/Newsreader-OFL.txt)).
- The GitHub and LinkedIn icons come from [Skill Icons](https://github.com/tandpfun/skill-icons) (MIT). Logos belong to their owners.
- Paper figures are shared with my co-authors, and publishers' terms may apply.

## Reference

[1] M. Peastrel, R. Lynch and A. Armenti, Jr., "Terminal velocity of a shuttlecock in vertical fall," *American Journal of Physics*, vol. 48, no. 7, pp. 511–513, 1980. Summary on [QUBES](https://qubeshub.org/publications/3782/?v=1).
