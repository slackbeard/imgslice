# Photo Cropper
[Source code](https://github.com/slackbeard/imgslice)

Automatically crop photos from a scan sheet of multiple photos.

Example:
![screenshot](./screenshot.png)

## Development

To run the dev server locally:
`npm run dev`

## Build

To build for production:
` npm run build `

## How it works

The app uses a trained U-net neural network model to segment the photos from the background, even if the photos overlap to a small extent. This produces a black-and-white segmentation mask where white represents a photo and black represents the background.

The segmentation mask is then analyzed with OpenCV to find contours and filter out noise. Finally, OpenCV finds the minimum oriented rectangle for each contour and uses these rectangles to crop individual photos.

The cropped photos can be resized, rotated and moved using the UI controls. This interface was built using React and SVG for the UI.
