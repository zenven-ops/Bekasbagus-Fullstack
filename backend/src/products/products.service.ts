import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto) {
    const namaBersih = createProductDto.nama.trim();
    const lokasiBersih = createProductDto.lokasi.trim();

    if (lokasiBersih.length < 3) {
      throw new BadRequestException(
        'Lokasi titik temu COD harus jelas (minimal 3 karakter).',
      );
    }

    // Cek duplikasi iklan berdasarkan nama & lokasi di database (case-insensitive)
    const duplikat = await this.prisma.product.findFirst({
      where: {
        nama: { equals: namaBersih, mode: 'insensitive' },
        lokasi: { equals: lokasiBersih, mode: 'insensitive' },
      },
    });

    if (duplikat) {
      throw new ConflictException(
        `Barang "${namaBersih}" di lokasi "${lokasiBersih}" sudah terpasang di katalog.`,
      );
    }

    return this.prisma.product.create({
      data: {
        nama: namaBersih,
        kategori: createProductDto.kategori,
        harga: createProductDto.harga,
        kondisi: createProductDto.kondisi,
        lokasi: lokasiBersih,
        bisaCod: createProductDto.bisaCod ?? true,
        gambar:
          createProductDto.gambar?.trim() ||
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80',
      },
    });
  }

  async findAll(kategori?: string) {
    return this.prisma.product.findMany({
      where: kategori
        ? { kategori: { equals: kategori, mode: 'insensitive' } }
        : undefined,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Barang dengan ID ${id} tidak ditemukan.`);
    }

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    // Pastikan data dengan ID tersebut ada terlebih dahulu (melempar 404 jika tidak ada)
    await this.findOne(id);

    if (
      updateProductDto.lokasi !== undefined &&
      updateProductDto.lokasi.trim().length < 3
    ) {
      throw new BadRequestException(
        'Lokasi titik temu COD harus jelas (minimal 3 karakter).',
      );
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...(updateProductDto.nama !== undefined && {
          nama: updateProductDto.nama.trim(),
        }),
        ...(updateProductDto.kategori !== undefined && {
          kategori: updateProductDto.kategori,
        }),
        ...(updateProductDto.harga !== undefined && {
          harga: updateProductDto.harga,
        }),
        ...(updateProductDto.kondisi !== undefined && {
          kondisi: updateProductDto.kondisi,
        }),
        ...(updateProductDto.lokasi !== undefined && {
          lokasi: updateProductDto.lokasi.trim(),
        }),
        ...(updateProductDto.bisaCod !== undefined && {
          bisaCod: updateProductDto.bisaCod,
        }),
        ...(updateProductDto.gambar !== undefined && {
          gambar: updateProductDto.gambar.trim(),
        }),
      },
    });
  }

  async remove(id: number) {
    const product = await this.findOne(id);

    await this.prisma.product.delete({
      where: { id },
    });

    return {
      message: `Barang "${product.nama}" berhasil dihapus`,
      deletedId: id,
    };
  }

  // Query Lanjutan (Nilai Tambah): Statistik & Filter Count
  async getStats() {
    const [totalBarang, totalBisaCod, perKategori] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { bisaCod: true } }),
      this.prisma.product.groupBy({
        by: ['kategori'],
        _count: { id: true },
      }),
    ]);

    return {
      totalBarang,
      totalBisaCod,
      ringkasanKategori: perKategori.map((item) => ({
        kategori: item.kategori,
        jumlah: item._count.id,
      })),
    };
  }
}