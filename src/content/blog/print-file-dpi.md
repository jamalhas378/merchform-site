---
title: "What DPI should a print file be?"
description: "300 dpi at the size it will print. What that means in pixels for a shirt or hoodie, how to check a file, and what printers ask for."
date: 2026-12-10
---

A print file for a t-shirt or hoodie should be **300 dpi at the size it will actually print**. For a full front print of 12 x 16 inches, that is an image 3600 x 4800 pixels. Most print-on-demand services will accept less (often 150 dpi), but 300 is the number that never gets a file sent back.

The catch is the "at the size it will print" part. DPI on its own means nothing. What matters is how many pixels your artwork has, divided by how many inches it will cover on the shirt.

## What DPI actually measures

DPI (dots per inch, or PPI, pixels per inch, for a digital file) is how many pixels of your image land on each inch of fabric. The math is one line:

**pixels ÷ inches = dpi**

So the same file can be 300 dpi or 75 dpi depending on how big you print it. An image 3000 pixels wide is:

| Printed width | DPI | How it prints |
|---|---|---|
| 4 in | 750 | Sharp: a sleeve or chest logo |
| 10 in | 300 | Sharp |
| 12 in | 250 | Fine for most printers: a full front |
| 15 in | 200 | The lowest most printers accept |

This is also why the "dpi" number saved inside an image file is misleading. Changing it from 72 to 300 in Photoshop or Preview, without adding pixels, changes nothing about how the print looks. The printer only cares about the pixel count and the print size.

## How many pixels you need for real print areas

These are the print areas MerchForm uses for every top in the app. The front and back are the same size:

| Pixels needed | Front or back<br>12 × 16 in | Sleeve<br>4 × 4 in |
|---|---|---|
| At 300 dpi | 3600 × 4800 | 1200 × 1200 |
| At 150 dpi | 1800 × 2400 | 600 × 600 |

Your design doesn't have to fill the whole area. If your logo will print 8 inches wide, it needs 2400 pixels across at 300 dpi, whatever the print area is. On a hoodie the pocket usually limits the front anyway; [how big a hoodie print should be](/blog/hoodie-print-size) covers each placement, and the [print size calculator](/print-size-calculator) gives the size and pixels for any garment and shirt size.

## What printers actually ask for

Every printer sets its own number, and some change it per product. Here is what three common ones say, from their own pages:

| Printer | What they ask for |
|---|---|
| [Printful](https://www.printful.com/printful-design-guide) | At least 150 dpi for most products. Higher for small items like stickers and phone cases. Each product's file guidelines in the Design Maker have the final word. |
| [Printify](https://help.printify.com/hc/en-us/articles/4483617936657) | 300 dpi recommended. 120 to 150 dpi for very large items like blankets and leggings. PNG or JPEG. |
| [Custom Ink](https://www.customink.com/blog/image-resolution-guide/) | 300 dpi at print size recommended, 200 dpi minimum. Lower files are reviewed and adjusted rather than refused. |

So 150 dpi will usually upload without complaint, and 300 dpi is what every one of them recommends. If you make one file and send it to different printers, make it 300 dpi at the real print size and it will pass everywhere.

Going far above 300 doesn't help. Printful's guide notes that very high resolutions only slow processing without making the print any sharper.

## Why 72 dpi images print badly

A lot of artwork starts life on a screen: a Canva download, an Instagram post, an image saved from a website. These are usually small. A 1080 x 1080 image, the size of a square Instagram post, printed 12 inches wide comes out at 90 dpi. On fabric that shows as soft edges, jagged curves and blurry text.

You will sometimes read that 72 dpi is fine for a t-shirt. It isn't. 72 is an old screen setting and says nothing about how a file prints.

## Can you fix a low-resolution file?

Not really. Stretching a small image to more pixels (upscaling) makes a bigger file, but it can't add detail that was never there. The printer will accept it; the print will still look soft.

What does work:

- **Go back to the original.** Export again from the app or program you made it in, at the full print size.
- **Use vector art if you have it.** A logo made as a vector (SVG, AI, PDF) can be exported at any size with no loss. Export it as a PNG at the pixel size from the table above. For screen printing, send the vector itself: [what file a screen printer needs](/blog/screen-print-file-format).
- **Print it smaller.** If your file is 1200 pixels wide, it is 300 dpi at 4 inches: a sleeve print or a small chest logo. A sharp small print beats a blurry full front.
- **Redraw simple artwork.** Text and simple shapes are quick to rebuild at full size.

## How to check a file before you upload it

You need the image's size in pixels. Then divide by the inches it will print.

- **iPhone:** open the image in Photos and swipe up, or tap the info button. The pixel size is shown under the camera or file details.
- **Mac:** open the image in Preview, then Tools > Show Inspector.
- **Windows:** right-click the file, Properties, then the Details tab.

Then do the sum. A 2400 x 3000 pixel file printed 10 inches wide is 240 dpi: fine for Printful or Custom Ink, a little under Printify's recommendation. The same file at 12 inches is 200 dpi: the edge of acceptable.

## The other things a print file needs

DPI is the part people ask about, but a file can be sharp and still print wrong:

- **A transparent background.** Save as PNG with transparency. A JPG has no transparency, so its background, even a white one, prints as a box around your design.
- **Cropped to the artwork.** Trim empty space around the design so the printer places what you meant to place.
- **The real size.** Make the file at the size it should print, so nobody has to guess and scale it.

A worn, vintage look goes into this same file, as fully transparent specks and cracks: [how to get a distressed print look](/blog/distressed-print) shows how. The same clean file works whether the design is printed flat, in puff or embroidered. If you are still choosing a finish, [puff print vs embroidery](/blog/puff-print-vs-embroidery) compares the two.

## Getting the size right before you print

The hardest part is knowing what size your design will be on the shirt before you have a shirt. In [MerchForm](/t-shirt-mockup), the app shows your print's size in inches as you place it on a 3D tee or [hoodie](/hoodie-mockup), and exports a transparent 300 dpi PNG of each printed side at exactly that size. It can't add detail your artwork doesn't have, so the pixel check above still applies to the image you start with. More on the print file is on the [support page](/support).

## Quick answers

### What DPI should a t-shirt print file be?

300 dpi at the size it will print. Many printers accept 150 dpi, but 300 passes everywhere.

### How many pixels is 300 dpi for a 12 x 16 inch print?

3600 x 4800 pixels.

### Is 72 dpi good enough for printing?

No. A screen-sized image printed on a shirt comes out blurry.

### Does changing the DPI setting in Photoshop make a file sharper?

No. Only adding real detail does: a bigger original export, or vector art exported at full size.

### Should a print file be PNG or JPG?

PNG with a transparent background, unless your design is a full rectangle with its own background.
