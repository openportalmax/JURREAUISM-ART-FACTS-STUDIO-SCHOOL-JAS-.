<!-- coderabbit-ai-generated:v1 -->

# JAS evidence closure: artwork rights and gallery measurement

The work package labels in this guide refer to the Founder’s post–Sprint 14 execution register.

## WP006: prepare an artwork rights record

1. In the private Studio and Archive, save the artwork revision and create its artwork archive entry.
2. In Historical recovery, add a source record and preserve a file that you have authority to hold. Use a synthetic fixture in the sample workspace. The system stores the file as an opaque attachment and records its original filename, size and SHA-256 digest.
3. In Artwork rights, select the archive revision and the recovery revision with the preserved file. Record the reported permissions, restrictions or uncertainty. When reporting a permission or restriction, identify the reported rights holder or licensing party and the document reference.
4. To correct a report, add a new evidence revision. The archived artwork link is fixed; a correction can point to a different recovery revision. Earlier reports remain viewable.

The archive link and stored fingerprint are assigned by the server. They support traceability. They do not prove that the source depicts the artwork, that a reported licensor owns rights, or that a publication or sale is authorized. No record here changes gallery or commerce release state. Keep originals and rights documents private until the Founder or approved authority resolves the relevant permissions.

## WP003: reproduce the gallery frame diagnostic

1. Start the sample Preview with `JAS_DEMO=1 npm start` and open the Workspace in cloud Chromium through `coderabbit-agent-browser`.
2. Choose a room, place a synthetic saved artwork revision, use **Spatial room**, and make sure the gallery is visible with reduced motion off. Keep viewport and tab visibility fixed during the run.
3. From the checkout run:

```sh
node scripts/gallery-benchmark.mjs cloud-preview
```

The script uses the selected browser; it does not launch a separate browser. It excludes one warm-up, then measures five four-second passes with a camera move every 500 ms. It reports mean animation callback rate, 95th percentile callback interval, frames over 20 ms, viewport, browser, room and whether artwork was loaded.

For representative-hardware qualification, document machine and GPU, browser and viewport, artwork version and workload, and independently verify compositor/presentation evidence. The runner accepts `supported-hardware` as an operator label; changing the label does not change the browser or qualify it. The cloud diagnostic cannot certify 60 FPS on supported hardware, production Core Web Vitals, Lighthouse or assistive technology behavior.