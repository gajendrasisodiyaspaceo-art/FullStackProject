import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/services/product_service.dart';
import 'package:b2c_mobile_app/models/review_model.dart';

class ReviewsScreen extends StatefulWidget {
  final String productId;
  final double? averageRating;
  final int? totalReviews;
  final String? productName;
  final String? productImage;

  const ReviewsScreen({
    super.key,
    required this.productId,
    this.averageRating,
    this.totalReviews,
    this.productName,
    this.productImage,
  });

  @override
  State<ReviewsScreen> createState() => _ReviewsScreenState();
}

class _ReviewsScreenState extends State<ReviewsScreen> {
  final ProductService _productService = ProductService();
  List<ReviewModel> _reviews = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadReviews();
  }

  Future<void> _loadReviews() async {
    setState(() { _isLoading = true; _error = null; });
    try {
      final response = await _productService.getProductReviews(widget.productId);
      final data = response.data['data'] ?? response.data;
      final List<dynamic> reviewList = data is List ? data : (data['reviews'] ?? []);
      setState(() {
        _reviews = reviewList.map((json) => ReviewModel.fromJson(json as Map<String, dynamic>)).toList();
      });
    } catch (e) {
      setState(() => _error = 'Failed to load reviews');
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(context),
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  children: [
                    _buildRatingSummary(),
                    const Divider(
                      color: AppColors.divider,
                      thickness: 0.5,
                      height: 1,
                    ),
                    _buildReviewsList(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 12),
      child: Row(
        children: [
          IconButton(
            onPressed: () => Navigator.pop(context),
            icon: const Icon(
              Icons.arrow_back_ios_new,
              color: AppColors.textPrimary,
              size: 20,
            ),
          ),
          Expanded(
            child: Text(
              'Reviews',
              style: GoogleFonts.playfairDisplay(
                color: AppColors.textPrimary,
                fontSize: 28,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
          TextButton(
            onPressed: () async {
              final result = await Navigator.pushNamed(
                context,
                AppRoutes.writeReview,
                arguments: widget.productId,
              );
              if (result == true) _loadReviews();
            },
            child: Text(
              'Write',
              style: GoogleFonts.inter(
                color: AppColors.gold,
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRatingSummary() {
    final avgRating = widget.averageRating ?? 0.0;
    final totalReviews = widget.totalReviews ?? 0;
    final fullStars = avgRating.round().clamp(0, 5);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Left side: big rating number + stars + count
          Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Text(
                avgRating.toStringAsFixed(1),
                style: GoogleFonts.jetBrainsMono(
                  color: AppColors.textPrimary,
                  fontSize: 40,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 4),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: List.generate(5, (index) {
                  return Icon(
                    index < fullStars ? Icons.star : Icons.star_border,
                    color: index < fullStars ? AppColors.gold : AppColors.textMuted,
                    size: 18,
                  );
                }),
              ),
              const SizedBox(height: 6),
              Text(
                '$totalReviews review${totalReviews == 1 ? '' : 's'}',
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 13,
                ),
              ),
            ],
          ),
          const SizedBox(width: 28),
          // Right side: rating bars
          Expanded(
            child: Column(
              children: [
                _buildRatingBar(5, _getRatingBarValue(5)),
                const SizedBox(height: 6),
                _buildRatingBar(4, _getRatingBarValue(4)),
                const SizedBox(height: 6),
                _buildRatingBar(3, _getRatingBarValue(3)),
                const SizedBox(height: 6),
                _buildRatingBar(2, _getRatingBarValue(2)),
                const SizedBox(height: 6),
                _buildRatingBar(1, _getRatingBarValue(1)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  double _getRatingBarValue(int star) {
    if (_reviews.isEmpty) return 0.0;
    final count = _reviews.where((r) => r.rating.round() == star).length;
    return count / _reviews.length;
  }

  Widget _buildRatingBar(int rating, double value) {
    return Row(
      children: [
        Text(
          '$rating',
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 12,
            fontWeight: FontWeight.w500,
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: value,
              minHeight: 6,
              backgroundColor: AppColors.surfaceLight,
              valueColor: const AlwaysStoppedAnimation<Color>(AppColors.gold),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildReviewsList() {
    if (_isLoading) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 40),
        child: Center(
          child: CircularProgressIndicator(
            strokeWidth: 2,
            valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
          ),
        ),
      );
    }

    if (_error != null) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 40, horizontal: 20),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.error_outline,
                color: AppColors.textMuted,
                size: 40,
              ),
              const SizedBox(height: 12),
              Text(
                _error!,
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 14,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              TextButton(
                onPressed: _loadReviews,
                child: Text(
                  'Retry',
                  style: GoogleFonts.inter(
                    color: AppColors.gold,
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_reviews.isEmpty) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 40, horizontal: 20),
        child: Center(
          child: Text(
            'No reviews yet. Be the first to write one!',
            style: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 14,
            ),
            textAlign: TextAlign.center,
          ),
        ),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: _reviews.length,
      separatorBuilder: (context, index) => const Divider(
        color: AppColors.divider,
        thickness: 0.5,
        height: 32,
      ),
      itemBuilder: (context, index) {
        final review = _reviews[index];
        return _buildReviewCard(review);
      },
    );
  }

  Widget _buildReviewCard(ReviewModel review) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            // Avatar
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: AppColors.gold.withValues(alpha: 0.15),
                shape: BoxShape.circle,
              ),
              child: Center(
                child: Text(
                  review.userName.isNotEmpty
                      ? review.userName[0].toUpperCase()
                      : '?',
                  style: GoogleFonts.inter(
                    color: AppColors.gold,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 10),
            // Name and date
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    review.userName,
                    style: GoogleFonts.inter(
                      color: AppColors.textPrimary,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    DateFormat('MMM d, yyyy').format(review.createdAt),
                    style: GoogleFonts.inter(
                      color: AppColors.textMuted,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),
            // Stars
            Row(
              mainAxisSize: MainAxisSize.min,
              children: List.generate(5, (index) {
                return Icon(
                  index < review.rating.round()
                      ? Icons.star
                      : Icons.star_border,
                  color: AppColors.gold,
                  size: 14,
                );
              }),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Text(
          review.comment,
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 13,
            height: 1.4,
          ),
        ),
      ],
    );
  }
}
