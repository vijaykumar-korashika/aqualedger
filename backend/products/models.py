from django.db import models


class Product(models.Model):

    # ==========================================
    # Product Code
    # Auto-generated
    # Example: AQL-PRD-001
    # ==========================================

    product_code = models.CharField(
        max_length=20,
        unique=True,
        blank=True
    )


    # ==========================================
    # Product Information
    # Optional Fields
    # ==========================================

    product_name = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    category = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    unit = models.CharField(
        max_length=20,
        blank=True,
        default=""
    )


    # ==========================================
    # Price Information
    # Optional
    # Default = 0
    # ==========================================

    purchase_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    selling_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )


    # ==========================================
    # Stock Information
    # ==========================================

    stock_quantity = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    minimum_stock = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )


    # ==========================================
    # Product Status
    # ==========================================

    STATUS_CHOICES = (
        ("Active", "Active"),
        ("Inactive", "Inactive"),
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="Active"
    )


    # ==========================================
    # Timestamps
    # ==========================================

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )


    # ==========================================
    # String Representation
    # ==========================================

    def __str__(self):

        return (
            self.product_name
            or self.product_code
        )


    # ==========================================
    # Auto Generate Product Code
    # ==========================================

    def save(
        self,
        *args,
        **kwargs
    ):

        if not self.product_code:

            last_product = (
                Product.objects
                .order_by("id")
                .last()
            )

            if last_product:

                number = (
                    last_product.id + 1
                )

            else:

                number = 1

            self.product_code = (
                f"AQL-PRD-{number:03d}"
            )

        super().save(
            *args,
            **kwargs
        )