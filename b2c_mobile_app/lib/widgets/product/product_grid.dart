import 'package:flutter/material.dart';
import 'package:b2c_mobile_app/models/product_model.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';
import 'package:b2c_mobile_app/widgets/product/product_card.dart';

class ProductGrid extends StatelessWidget {
  final List<ProductModel> products;
  final bool isLoading;
  final Function(ProductModel)? onProductTap;
  final Function(String)? onWishlistTap;
  final Set<String> wishlistIds;

  const ProductGrid({
    super.key,
    required this.products,
    this.isLoading = false,
    this.onProductTap,
    this.onWishlistTap,
    this.wishlistIds = const {},
  });

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return GridView.builder(
        shrinkWrap: true,
        padding: EdgeInsets.zero,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
          childAspectRatio: 0.65,
        ),
        itemCount: 6,
        itemBuilder: (context, index) {
          return const ShimmerLoading(
            width: double.infinity,
            height: double.infinity,
            borderRadius: 12,
          );
        },
      );
    }

    return GridView.builder(
      shrinkWrap: true,
      padding: EdgeInsets.zero,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 0.65,
      ),
      itemCount: products.length,
      itemBuilder: (context, index) {
        final product = products[index];
        return ProductCard(
          product: product,
          isWishlisted: wishlistIds.contains(product.id),
          onTap: onProductTap != null
              ? () => onProductTap!(product)
              : null,
          onWishlistTap: onWishlistTap != null
              ? () => onWishlistTap!(product.id)
              : null,
        );
      },
    );
  }
}
