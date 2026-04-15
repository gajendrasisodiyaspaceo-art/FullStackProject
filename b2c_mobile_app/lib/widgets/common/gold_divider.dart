import 'package:flutter/material.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';

class GoldDivider extends StatelessWidget {
  final double? indent;
  final double? endIndent;
  final double thickness;

  const GoldDivider({
    super.key,
    this.indent,
    this.endIndent,
    this.thickness = 0.5,
  });

  @override
  Widget build(BuildContext context) {
    return Divider(
      color: AppColors.gold.withValues(alpha: 0.3),
      thickness: thickness,
      indent: indent,
      endIndent: endIndent,
    );
  }
}
