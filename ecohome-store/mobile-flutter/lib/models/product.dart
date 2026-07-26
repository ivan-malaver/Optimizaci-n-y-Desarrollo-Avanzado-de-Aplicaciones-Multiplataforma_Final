class Product {
  final int id;
  final String name;
  final double price;
  final String? description;
  final int? createdBy;
  final String? creatorUsername;
  final String? creatorEmail;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  Product({
    required this.id,
    required this.name,
    required this.price,
    this.description,
    this.createdBy,
    this.creatorUsername,
    this.creatorEmail,
    this.createdAt,
    this.updatedAt,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      price: (json['price'] ?? 0).toDouble(),
      description: json['description'],
      createdBy: json['created_by'],
      creatorUsername: json['creator_username'],
      creatorEmail: json['creator_email'],
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'])
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'price': price,
      'description': description,
      'created_by': createdBy,
      'creator_username': creatorUsername,
      'creator_email': creatorEmail,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }
}