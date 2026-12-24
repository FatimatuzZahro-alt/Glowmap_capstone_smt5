import { string } from "joi";

export interface SeedPermissionDefinition {
    name: string;
    description: string;
}

export interface SeedRoleDefinition {
    name: string;
    description: string;
}

//Role otomatis untuk user yang register sendiri
export const DEFAULT_USER_ROLE = 'customer';

export const SEED_PERMISSIONS: SeedPermissionDefinition[] = [
    //Produk
    { name: 'product.view', description: 'Melihat daftar dan detail produk' },
    { name: 'product.create', description: 'Menambah produk baru' },
    { name: 'product.edit', description: 'Memperbarui data produk' },
    { name: 'product.delete', description: 'Menghapus produk' },

    // Brand
    { name: 'brand.view', description: 'Melihat daftar brand' },
    { name: 'brand.create', description: 'Menambah brand baru' },
    { name: 'brand.edit', description: 'Memperbarui data brand' },
    { name: 'brand.delete', description: 'Menghapus brand' },

    // Kategori (category)
    { name: 'category.view', description: 'Melihat daftar kategori' },
    { name: 'category.create', description: 'Menambah kategori baru' },
    { name: 'category.edit', description: 'Memperbarui data kategori' },
    { name: 'category.delete', description: 'Menghapus kategori' },

    // Bahan / ingredient
    { name: 'ingredient.view', description: 'Melihat daftar dan detail bahan' },
    { name: 'ingredient.create', description: 'Menambah bahan baru' },
    { name: 'ingredient.edit', description: 'Memperbarui data bahan' },
    { name: 'ingredient.delete', description: 'Menghapus bahan' },

    // Pengecekan kulit (skin_check)
    { name: 'skin_check.create', description: 'Membuat pengecekan kulit baru' },
    {
        name: 'skin_check.view.own',
        description: 'Melihat riwayat pengecekan kulit milik sendiri (ABAC)',
    },
    {
        name: 'skin_check.view',
        description: 'Melihat semua pengecekan kulit milik semua user',
    },
    { name: 'skin_check.delete.own', description: 'menghapus riwayat cek kulit'},

    // Profil (profile)
    {
        name: 'profile.view.own',
        description: 'Melihat profil milik sendiri (ABAC)',
    },
    {
        name: 'profile.edit.own',
        description: 'Memperbarui profil milik sendiri (ABAC)',
    },

    // ROUTINE
    {
    name: 'routine.view.own',
    description: 'Melihat rutinitas skincare milik sendiri (ABAC)',
    },

    //PRODUK CHECK
    {
    name: 'product_check.create',
    description: 'Mengecek keamanan komposisi produk berdasarkan data diri sendiri',
    },

    // Administrasi sistem & RBAC
    { name: 'user.manage', description: 'Mengelola pengguna dan assignment role' },
    {
        name: 'role.manage',
        description: 'Mengelola role serta relasi user dan permission',
    },
    { name: 'permission.manage', description: 'Mengelola daftar permission' },
    ];

    export const SEED_ROLES: SeedRoleDefinition[] = [
    {
        name: 'admin',
        description: 'Administrator dengan akses penuh ke seluruh sistem',
    },
    {
        name: 'customer',
        description:
        'Pengguna terdaftar yang dapat melihat katalog dan melakukan skin check',
    },
];

export const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  admin: [
    'product.view',
    'product.create',
    'product.edit',
    'product.delete',
    'brand.view',
    'brand.create',
    'brand.edit',
    'brand.delete',
    'category.view',
    'category.create',
    'category.edit',
    'category.delete',
    'ingredient.view',
    'ingredient.create',
    'ingredient.edit',
    'ingredient.delete',
    'skin_check.view',
    'user.manage',
    'role.manage',
    'permission.manage',
  ],
  customer: [
    'product.view',
    'brand.view',
    'category.view',
    'ingredient.view',
    'skin_check.create',
    'skin_check.view.own',
    'skin_check.delete.own',
    'profile.view.own',
    'profile.edit.own',
    'routine.view.own',
    'product_check.create',
  ],
};