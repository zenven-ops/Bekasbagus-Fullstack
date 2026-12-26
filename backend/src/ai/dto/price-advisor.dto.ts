import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const KATEGORI_VALID = [
  'Elektronik',
  'Fashion',
  'Furnitur',
  'Hobi & Koleksi',
] as const;

const KONDISI_VALID = [
  'Mulus (Like New)',
  'Bekas Baik',
  'Ada Minus',
] as const;

export class PriceAdvisorDto {
  @IsString({ message: 'Nama barang harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama barang tidak boleh kosong.' })
  @MinLength(3, { message: 'Nama barang minimal 3 karakter.' })
  @MaxLength(100, { message: 'Nama barang maksimal 100 karakter.' })
  nama: string;

  @IsString({ message: 'Kategori harus berupa teks.' })
  @IsIn(KATEGORI_VALID, { message: 'Kategori barang tidak valid.' })
  kategori: string;

  @IsString({ message: 'Kondisi barang harus berupa teks.' })
  @IsIn(KONDISI_VALID, { message: 'Kondisi barang tidak valid.' })
  kondisi: string;

  @IsOptional()
  @IsInt({ message: 'Harga rencana harus berupa angka bulat.' })
  @Min(1000, { message: 'Harga rencana minimal Rp 1.000.' })
  @Max(500000000, { message: 'Harga rencana maksimal Rp 500.000.000.' })
  hargaRencana?: number;

  @IsOptional()
  @IsString({ message: 'Catatan minus harus berupa teks.' })
  @MaxLength(400, { message: 'Catatan minus maksimal 400 karakter.' })
  catatanMinus?: string;
}