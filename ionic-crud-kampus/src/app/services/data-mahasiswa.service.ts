import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class DataMahasiswaService {

  private KEY_MAHASISWA = 'data_mahasiswa_app';

  constructor() { }

  // FUNGSI 1: Membaca Data
  async getData() {
    const { value } = await Preferences.get({ key: this.KEY_MAHASISWA });
    return value ? JSON.parse(value) : [];
  }

  // FUNGSI 2: Menambah Data Baru
  async tambahData(mahasiswaBaru: any) {
    const dataLama = await this.getData();
    mahasiswaBaru.id = Date.now();
    dataLama.push(mahasiswaBaru);
    
    return await Preferences.set({
      key: this.KEY_MAHASISWA,
      value: JSON.stringify(dataLama)
    });
  }

  // FUNGSI 3: Menghapus Data berdasarkan ID
  async hapusData(id: number) {
    const dataLama = await this.getData();
    const dataBaru = dataLama.filter((mhs: any) => mhs.id !== id);
    
    return await Preferences.set({
      key: this.KEY_MAHASISWA,
      value: JSON.stringify(dataBaru)
    });
  }

  // FUNGSI 4: Update Data berdasarkan ID
  async updateData(dataBaru: any) {
    const dataLama = await this.getData();
    
    // Cari index data yang akan diupdate
    const index = dataLama.findIndex((mhs: any) => mhs.id === dataBaru.id);
    
    if (index !== -1) {
      // Update data di array
      dataLama[index] = { ...dataLama[index], ...dataBaru };
      
      // Simpan kembali ke penyimpanan
      return await Preferences.set({
        key: this.KEY_MAHASISWA,
        value: JSON.stringify(dataLama)
      });
    }
    
    return null;
  }
}