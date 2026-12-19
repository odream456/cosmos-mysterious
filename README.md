# Why is the cosmos mysterious?

A small explorable website I made for the [Hack Club Explorables](https://explorables.hackclub.com) challenge.

About 95% of the universe is stuff we've never seen directly. Instead of telling you that, this site lets you find it out yourself:

1. **Take a guess**: how much of the universe is ordinary matter?
2. **Spin a galaxy**: stars fly away unless you add invisible mass (dark matter).
3. **Stretch space**: stand on any galaxy and watch all the others move away (expansion and dark energy).
4. **Race the light**: grow the universe's age to see the observable horizon, and why the night sky is dark (Olbers' paradox).
5. **Open questions**: what scientists still don't know.

## Run it

It's plain HTML, CSS and JavaScript with no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```
python -m http.server
```

## Notes

The simulations use toy units and skip relativity so they stay playable. The shapes of the results (flat rotation curves, Hubble's law, accelerating expansion, the light horizon) match the real physics.

## License

MIT
