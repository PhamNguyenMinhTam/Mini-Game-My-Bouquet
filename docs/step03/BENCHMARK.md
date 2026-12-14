# STEP 03 composition benchmark

## Method

Measured the synchronous `composeLetter()` function in a local Node process on Windows with Node.js `v24.19.0`. One warm-up composition was performed, followed by 100, 1,000 and 10,000 calls using the same valid answer vector `[0,1,2,3,4,0,1,2,3,4]`. The measurement excludes HTTP, frontend rendering, startup and deployment. Each row is a single sample; the heap delta is `heapUsed` before/after and is sensitive to garbage collection, so it is not an allocation or peak-memory measurement.

## Results

| Calls | Elapsed | Average/call | Throughput | Heap delta |
|---:|---:|---:|---:|---:|
| 100 | 8.68 ms | 0.0868 ms | 11,524 calls/s | -236,368 bytes |
| 1,000 | 69.73 ms | 0.0697 ms | 14,340 calls/s | +533,992 bytes |
| 10,000 | 696.42 ms | 0.0696 ms | 14,359 calls/s | +2,979,680 bytes |

The negative heap deltas indicate garbage collection during measurement, not negative allocations. These local samples are a repeatability/sanity check, not a production performance guarantee. The composer resolves only the requested ten flowers/messages and five paragraphs; it does not iterate over the full 9,765,625-ID space.
