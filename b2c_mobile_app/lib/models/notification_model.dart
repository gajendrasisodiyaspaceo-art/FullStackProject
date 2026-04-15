import 'package:flutter/material.dart';

class NotificationModel {
  final String id;
  final String type;
  final String title;
  final String body;
  final Map<String, dynamic> data;
  final bool isRead;
  final String? relatedOrder;
  final DateTime createdAt;

  const NotificationModel({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    this.data = const {},
    this.isRead = false,
    this.relatedOrder,
    required this.createdAt,
  });

  factory NotificationModel.fromJson(Map<String, dynamic> json) {
    return NotificationModel(
      id: (json['_id'] ?? json['id'])?.toString() ?? '',
      type: json['type'] as String? ?? '',
      title: json['title'] as String? ?? '',
      body: json['body'] as String? ?? '',
      data: json['data'] is Map<String, dynamic>
          ? json['data'] as Map<String, dynamic>
          : {},
      isRead: json['isRead'] as bool? ?? false,
      relatedOrder: json['relatedOrder']?.toString(),
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ??
          DateTime.now(),
    );
  }

  NotificationModel copyWith({bool? isRead}) {
    return NotificationModel(
      id: id,
      type: type,
      title: title,
      body: body,
      data: data,
      isRead: isRead ?? this.isRead,
      relatedOrder: relatedOrder,
      createdAt: createdAt,
    );
  }

  IconData get icon {
    switch (type) {
      case 'order_placed':
        return Icons.receipt_outlined;
      case 'order_shipped':
        return Icons.local_shipping_outlined;
      case 'order_delivered':
        return Icons.check_circle_outline;
      case 'order_cancelled':
        return Icons.cancel_outlined;
      case 'payment_confirmed':
        return Icons.credit_card;
      case 'price_drop':
        return Icons.trending_down;
      case 'promotion':
        return Icons.local_offer_outlined;
      case 'review_request':
        return Icons.star_outline;
      case 'payment_failed':
        return Icons.credit_card_off;
      case 'refund_processed':
        return Icons.currency_exchange;
      case 'return_created':
        return Icons.assignment_return_outlined;
      case 'return_updated':
        return Icons.sync;
      case 'review_approved':
        return Icons.star;
      case 'review_rejected':
        return Icons.star_half;
      case 'welcome':
        return Icons.celebration_outlined;
      default:
        return Icons.notifications_outlined;
    }
  }
}
