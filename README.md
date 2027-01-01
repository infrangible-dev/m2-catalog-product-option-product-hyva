# Infrangible Catalog Product Option Product Hyvä

Shows the custom options that add another product, like
[Catalog Product Option Product](https://www.infrangible.dev/modules/catalog-product-option-product) in Luma, on the product page of
stores with a Hyvä theme.

## Features

- Simple products have a checkbox with their name and price.
- Configurable products have the swatches or drop-downs of their attributes. Combinations without a variant in stock cannot
  be selected.
- The preselected values and the links between the values of the main product and those of the option are applied.
- The price of the product page contains the price of the option as soon as a variant is complete.

## How it works

The price, the stock and the order of the added products are in the base module. This module replaces its template for the
product page, and adds a script without the swatch component of Hyvä, which belongs to the main product. It works with the CSP
version of the theme, too.

## Configuration

The product is selected at the custom option of the type "Product", see the base module.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-catalog-product-option-product` 2.0

## Installation

```bash
composer require infrangible/m2-catalog-product-option-product-hyva
bin/magento module:enable Infrangible_CatalogProductOptionProductHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Catalog Product Option Product Hyvä is licensed under the MIT License - see the LICENSE file for details.
