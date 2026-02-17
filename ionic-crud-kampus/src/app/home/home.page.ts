import { Component, OnInit } from '@angular/core';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, ToastController, IonicModule } from '@ionic/angular';

// --- TAMBAHAN PENTING (Agar Icon Muncul) ---
import { addIcons } from 'ionicons';
import { createOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class HomePage implements OnInit {
  
  dataMahasiswa: any[] = [];
  hasilPencarian: any[] = [];
  
  idEdit: number | null = null;
  inputNim = '';
  inputNama = '';
  inputJeniskelamin = '';
  inputProdi = '';

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    // --- DAFTARKAN ICON DI SINI ---
    addIcons({ createOutline, trashOutline });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData(event?: any) {
    this.api.getMahasiswa().subscribe({
      next: (res: any) => {
        this.dataMahasiswa = res;
        this.hasilPencarian = res;
        if (event) event.target.complete();
      },
      error: (err: any) => {
        this.tampilkanToast('Gagal memuat data', 'danger');
        if (event) event.target.complete();
      }
    });
  }

  handleRefresh(event: any) {
    this.loadData(event);
  }

  cariData(event: any) {
    const query = event.target.value.toLowerCase();
    this.hasilPencarian = this.dataMahasiswa.filter(mhs => {
      // Pastikan property ada sebelum di-lowercase untuk menghindari error null
      const nama = mhs.nama ? mhs.nama.toLowerCase() : '';
      const nim = mhs.nim ? mhs.nim.toLowerCase() : '';
      return nama.includes(query) || nim.includes(query);
    });
  }

  simpanData() {
    if (!this.inputNim || !this.inputNama || !this.inputJeniskelamin || !this.inputProdi) {
      this.tampilkanToast('Semua kolom harus diisi!', 'warning');
      return;
    }

    const data = {
      nim: this.inputNim,
      nama: this.inputNama,
      jenis_kelamin: this.inputJeniskelamin,
      jurusan: this.inputProdi
    };

    if (this.idEdit) {
      this.api.updateMahasiswa(this.idEdit, data).subscribe({
        next: () => {
          this.tampilkanToast('Data berhasil diupdate', 'success');
          this.resetForm();
          this.loadData();
        },
        error: (err: any) => {
          this.tampilkanToast(err.error?.message || 'Gagal update data', 'danger');
        }
      });
    } else {
      this.api.tambahMahasiswa(data).subscribe({
        next: () => {
          this.tampilkanToast('Data berhasil ditambahkan', 'success');
          this.resetForm();
          this.loadData();
        },
        error: (err: any) => {
          this.tampilkanToast(err.error?.message || 'Gagal tambah data', 'danger');
        }
      });
    }
  }

  editData(mhs: any) {
    this.idEdit = mhs.id;
    this.inputNim = mhs.nim;
    this.inputNama = mhs.nama;
    this.inputJeniskelamin = mhs.jenis_kelamin;
    this.inputProdi = mhs.jurusan;
  }

  async konfirmasiHapus(id: number) {
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi',
      message: 'Yakin ingin menghapus data ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'confirm',
          handler: () => {
            this.api.deleteMahasiswa(id).subscribe(() => {
              this.tampilkanToast('Data terhapus', 'danger');
              this.loadData();
            });
          }
        }
      ]
    });
    await alert.present();
  }

  resetForm() {
    this.idEdit = null;
    this.inputNim = '';
    this.inputNama = '';
    this.inputJeniskelamin = '';
    this.inputProdi = '';
  }

  async tampilkanToast(pesan: string, warna: string) {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2000,
      color: warna,
      position: 'bottom'
    });
    await toast.present();
  }
}