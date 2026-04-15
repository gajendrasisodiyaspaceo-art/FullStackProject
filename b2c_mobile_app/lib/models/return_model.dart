enum ReturnStatus {
  requested,
  approved,
  rejected,
  picked_up,
  received,
  refund_initiated,
  completed;

  String get displayName {
    switch (this) {
      case ReturnStatus.requested:
        return 'Requested';
      case ReturnStatus.approved:
        return 'Approved';
      case ReturnStatus.rejected:
        return 'Rejected';
      case ReturnStatus.picked_up:
        return 'Picked Up';
      case ReturnStatus.received:
        return 'Received';
      case ReturnStatus.refund_initiated:
        return 'Refund Initiated';
      case ReturnStatus.completed:
        return 'Completed';
    }
  }

  static ReturnStatus fromString(String value) {
    return ReturnStatus.values.firstWhere(
      (s) => s.name == value.toLowerCase().replaceAll(' ', '_'),
      orElse: () => ReturnStatus.requested,
    );
  }
}

enum ReturnReason {
  defective,
  wrong_item,
  not_as_described,
  changed_mind,
  size_fit,
  other;

  String get displayName {
    switch (this) {
      case ReturnReason.defective:
        return 'Defective';
      case ReturnReason.wrong_item:
        return 'Wrong Item';
      case ReturnReason.not_as_described:
        return 'Not As Described';
      case ReturnReason.changed_mind:
        return 'Changed Mind';
      case ReturnReason.size_fit:
        return 'Size/Fit Issue';
      case ReturnReason.other:
        return 'Other';
    }
  }

  static ReturnReason fromString(String value) {
    return ReturnReason.values.firstWhere(
      (r) =>
          r.name ==
          value.toLowerCase().replaceAll(' ', '_').replaceAll('/', '_'),
      orElse: () => ReturnReason.other,
    );
  }
}

class ReturnItem {
  final String orderItemId;
  final int quantity;
  final ReturnReason reason;
  final String? notes;

  const ReturnItem({
    required this.orderItemId,
    required this.quantity,
    required this.reason,
    this.notes,
  });

  factory ReturnItem.fromJson(Map<String, dynamic> json) {
    return ReturnItem(
      orderItemId: (json['orderItem'] ?? json['orderItemId'])?.toString() ?? '',
      quantity: (json['quantity'] as num?)?.toInt() ?? 1,
      reason: ReturnReason.fromString(json['reason'] as String? ?? 'other'),
      notes: json['notes'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'orderItemId': orderItemId,
      'quantity': quantity,
      'reason': reason.name,
      if (notes != null && notes!.isNotEmpty) 'notes': notes,
    };
  }

  @override
  String toString() {
    return 'ReturnItem(orderItemId: $orderItemId, quantity: $quantity, reason: ${reason.displayName})';
  }
}

class ReturnStatusHistory {
  final ReturnStatus status;
  final String? note;
  final String? updatedBy;
  final DateTime createdAt;

  const ReturnStatusHistory({
    required this.status,
    this.note,
    this.updatedBy,
    required this.createdAt,
  });

  factory ReturnStatusHistory.fromJson(Map<String, dynamic> json) {
    return ReturnStatusHistory(
      status:
          ReturnStatus.fromString(json['status'] as String? ?? 'requested'),
      note: json['note'] as String?,
      updatedBy: json['updatedBy']?.toString(),
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ??
          DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'status': status.name,
      'note': note,
      'updatedBy': updatedBy,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}

class ReturnModel {
  final String id;
  final String returnNumber;
  final String orderId;
  final String? orderNumber;
  final double? orderTotal;
  final List<ReturnItem> items;
  final ReturnStatus status;
  final List<ReturnStatusHistory> statusHistory;
  final double? refundAmount;
  final String? refundMethod;
  final String? adminNotes;
  final String? customerNotes;
  final List<String> images;
  final DateTime createdAt;
  final DateTime updatedAt;

  const ReturnModel({
    required this.id,
    required this.returnNumber,
    required this.orderId,
    this.orderNumber,
    this.orderTotal,
    this.items = const [],
    this.status = ReturnStatus.requested,
    this.statusHistory = const [],
    this.refundAmount,
    this.refundMethod,
    this.adminNotes,
    this.customerNotes,
    this.images = const [],
    required this.createdAt,
    required this.updatedAt,
  });

  factory ReturnModel.fromJson(Map<String, dynamic> json) {
    // The order field can be a string (ID) or a populated object
    final orderField = json['order'];
    String orderId;
    String? orderNumber;
    double? orderTotal;

    if (orderField is Map<String, dynamic>) {
      orderId = (orderField['_id'] ?? orderField['id'])?.toString() ?? '';
      orderNumber = orderField['orderNumber']?.toString();
      orderTotal = (orderField['total'] as num?)?.toDouble();
    } else {
      orderId = orderField?.toString() ?? '';
    }

    return ReturnModel(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      returnNumber: (json['returnNumber'] ?? '').toString(),
      orderId: orderId,
      orderNumber: orderNumber,
      orderTotal: orderTotal,
      items: json['items'] != null
          ? (json['items'] as List<dynamic>)
              .map(
                  (item) => ReturnItem.fromJson(item as Map<String, dynamic>))
              .toList()
          : [],
      status:
          ReturnStatus.fromString(json['status'] as String? ?? 'requested'),
      statusHistory: json['statusHistory'] != null
          ? (json['statusHistory'] as List<dynamic>)
              .map((entry) =>
                  ReturnStatusHistory.fromJson(entry as Map<String, dynamic>))
              .toList()
          : [],
      refundAmount: (json['refundAmount'] as num?)?.toDouble(),
      refundMethod: json['refundMethod'] as String?,
      adminNotes: json['adminNotes'] as String?,
      customerNotes: json['customerNotes'] as String?,
      images: json['images'] != null
          ? (json['images'] as List<dynamic>)
              .map((img) => img.toString())
              .toList()
          : [],
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ??
          DateTime.now(),
      updatedAt: DateTime.tryParse(json['updatedAt']?.toString() ?? '') ??
          DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'returnNumber': returnNumber,
      'orderId': orderId,
      'orderNumber': orderNumber,
      'items': items.map((item) => item.toJson()).toList(),
      'status': status.name,
      'statusHistory': statusHistory.map((entry) => entry.toJson()).toList(),
      'refundAmount': refundAmount,
      'refundMethod': refundMethod,
      'adminNotes': adminNotes,
      'customerNotes': customerNotes,
      'images': images,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  ReturnModel copyWith({
    String? id,
    String? returnNumber,
    String? orderId,
    String? orderNumber,
    double? orderTotal,
    List<ReturnItem>? items,
    ReturnStatus? status,
    List<ReturnStatusHistory>? statusHistory,
    double? refundAmount,
    String? refundMethod,
    String? adminNotes,
    String? customerNotes,
    List<String>? images,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return ReturnModel(
      id: id ?? this.id,
      returnNumber: returnNumber ?? this.returnNumber,
      orderId: orderId ?? this.orderId,
      orderNumber: orderNumber ?? this.orderNumber,
      orderTotal: orderTotal ?? this.orderTotal,
      items: items ?? this.items,
      status: status ?? this.status,
      statusHistory: statusHistory ?? this.statusHistory,
      refundAmount: refundAmount ?? this.refundAmount,
      refundMethod: refundMethod ?? this.refundMethod,
      adminNotes: adminNotes ?? this.adminNotes,
      customerNotes: customerNotes ?? this.customerNotes,
      images: images ?? this.images,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  String toString() {
    return 'ReturnModel(id: $id, returnNumber: $returnNumber, status: ${status.displayName})';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ReturnModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
