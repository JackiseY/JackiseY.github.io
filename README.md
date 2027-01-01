# jingboyue.com

Personal academic website of **Jingbo (Jackie) Yue**, graduate researcher in the Video and Image Processing Laboratory (VIPER) at Purdue University. I study how vision-language models measure objects and verify predictions when only part of the evidence is visible.

My work on multimodal agents explores when to retrieve external knowledge, which image regions to inspect again, and how to revise a prediction when the evidence conflicts with it. In [Open-KNEAD](https://jingboyue.com/publications/open-knead.html), we estimate the mass of each food in a meal and selectively retrieve matching entries from a nutrition database. My [work on visual verification](https://jingboyue.com/publications/verification-recovery.html) examines how to check food identities and region coverage separately, then recover missed items.

[Website](https://jingboyue.com/) · [Publications](https://jingboyue.com/#publications) · [Research](https://jingboyue.com/#research) · [Interactive demo](https://jingboyue.com/#demo) · [Projects](https://jingboyue.com/projects/) · [CV](https://jingboyue.com/cv.html)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/home-dark.webp">
  <img src="assets/readme/home-light.webp" alt="Homepage with a ridgeline drawing under the introduction. A small crab hides behind a hill, and a detection box reads: crab, 52% visible.">
</picture>

## Why there are crabs

My research asks how a model can check a prediction when only part of the evidence is visible. The site acts out that question in two places.

**On the ridgeline**, a crab hides behind the hills. A detection box reports how much of it can be seen. The number is measured from the drawing: the script tests points inside the crab's outline against the hills in front of it.

**In the footer**, two crabs play badminton on a court drawn to scale, and three short demos run on top of the game.

![The footer demo. A screen hides part of the shuttle's flight while the estimate carries on. Then the visitor calls a shuttle that lands beside the line, and a closer look gives a second estimate.](assets/readme/second-look-demo.gif)

| Demo | What happens | Related research |
| --- | --- | --- |
| **Predict the landing** | The flight is fitted to noisy sightings. The 13.40 m court sets the scale, and the range tightens as evidence arrives. | [Visual measurement and spatial reasoning](https://jingboyue.com/#spatial-reasoning) |
| **Block the view** | A screen hides part of the flight. The estimate carries on and states its uncertainty. | [Visual measurement and spatial reasoning](https://jingboyue.com/#spatial-reasoning) |
| **Call the line** | Make your call, then see whether the model requests a second measurement. Compare its decision with the true landing. | [Verifying visual evidence](https://jingboyue.com/#visual-evidence) |

These are illustrations. They simulate the questions I study and do not run the models or data from my papers.

### How the demos work

Everything is computed in the browser while you watch.

- **Flight.** Gravity plus drag that grows with the square of speed, with a terminal speed of 6.8 m/s as measured by Peastrel, Lynch and Armenti [1].
- **Estimate.** A damped least-squares fit recovers the launch position and velocity from sightings with Gaussian noise (0.3 m standard deviation). The uncertainty of the fit is carried through to the landing point and shown as an approximate 95% interval.
- **Line calls.** Landings are sampled uniformly within 30 cm on either side of the line. The first measurement adds Gaussian noise with a standard deviation of 6 cm. Only calls below 95% confidence receive a second, independent measurement (0.8 cm standard deviation). The verified estimate can still differ from the ground truth shown in the lens and used to score the rally.
- **Sampling.** The interactive examples alternate between reviewed and unreviewed shots to show both decisions. Each accuracy comparison uses a separate random sample of 1,000 shots without that selection.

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
- **The snowflake button** controls only the snow and remembers the setting. The hillside crab and the court demos are available year-round. Animation also stops when the visitor's system asks for reduced motion.

The site is plain HTML, CSS and JavaScript on GitHub Pages, written for this site, without a framework, template or analytics.

## Rights

**© 2026–2027 Jingbo Yue. All rights reserved.** See [LICENSE](LICENSE).

You are welcome to explore the code, try the demos, link to the site and quote short passages of my writing with credit and a link.

Please ask for written permission before reusing my original work, even if you plan to give credit. This includes individual crab illustrations, badminton animations, mountain and contour drawings, research visualizations, and the original graphic elements I added to the seal. The same terms apply to adapting the site or its protected elements into a personal, academic, institutional or commercial template.

The [full terms](LICENSE) preserve the rights granted by GitHub and applicable law, including fair use. For permission, contact [jyue.scholar@gmail.com](mailto:jyue.scholar@gmail.com).

Some parts belong to others or have their own terms:

- `compare_leaves.py` in [`assets/projects/leafspec/`](assets/projects/leafspec) is under the [MIT License](assets/projects/leafspec/LICENSE). The images and text beside it are not.
- DM Sans and Newsreader are under the SIL Open Font License ([DM Sans](assets/fonts/OFL.txt), [Newsreader](assets/fonts/Newsreader-OFL.txt)).
- The GitHub and LinkedIn icons come from [Skill Icons](https://github.com/tandpfun/skill-icons) (MIT). Logos belong to their owners.
- Paper figures are shared with my co-authors, and publishers' terms may apply.

## Reference

[1] M. Peastrel, R. Lynch and A. Armenti, Jr., "Terminal velocity of a shuttlecock in vertical fall," *American Journal of Physics*, vol. 48, no. 7, pp. 511–513, 1980. Summary on [QUBES](https://qubeshub.org/publications/3782/?v=1).
