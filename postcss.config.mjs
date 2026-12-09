const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // Tailwind v4 memancarkan CSS cascade layers (@layer). Mesin replay
    // Microsoft Clarity salah merekonstruksi @layer sehingga rekaman tampil
    // tanpa CSS / rusak. Plugin ini meratakan @layer menjadi aturan biasa
    // (menyesuaikan specificity) agar Clarity bisa menangkap gaya dengan benar.
    // Tidak memengaruhi pengguna asli — hanya membuat CSS lebih portabel.
    "@csstools/postcss-cascade-layers": {},
  },
};

export default config;
