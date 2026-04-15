import 'package:flutter/material.dart';

class CategoryIcons {
  CategoryIcons._();

  static IconData fromName(String name) {
    final lowered = name.toLowerCase();
    if (lowered.contains('electronic') || lowered.contains('tech')) {
      return Icons.devices;
    }
    if (lowered.contains('cloth') ||
        lowered.contains('fashion') ||
        lowered.contains('apparel')) {
      return Icons.checkroom;
    }
    if (lowered.contains('beauty') || lowered.contains('cosmetic')) {
      return Icons.face;
    }
    if (lowered.contains('home') || lowered.contains('decor')) {
      return Icons.home;
    }
    if (lowered.contains('jewel') ||
        lowered.contains('ring') ||
        lowered.contains('necklace')) {
      return Icons.diamond;
    }
    if (lowered.contains('watch')) return Icons.watch;
    if (lowered.contains('bag') || lowered.contains('handbag')) {
      return Icons.shopping_bag;
    }
    if (lowered.contains('shoe') || lowered.contains('footwear')) {
      return Icons.hiking;
    }
    if (lowered.contains('perfume') || lowered.contains('fragrance')) {
      return Icons.spa;
    }
    if (lowered.contains('sport') || lowered.contains('fitness')) {
      return Icons.fitness_center;
    }
    if (lowered.contains('book') || lowered.contains('stationery')) {
      return Icons.menu_book;
    }
    if (lowered.contains('toy') || lowered.contains('game')) {
      return Icons.toys;
    }
    if (lowered.contains('food') || lowered.contains('grocery')) {
      return Icons.restaurant;
    }
    if (lowered.contains('health') || lowered.contains('wellness')) {
      return Icons.health_and_safety;
    }
    if (lowered.contains('accessor')) return Icons.earbuds;
    return Icons.category;
  }
}
