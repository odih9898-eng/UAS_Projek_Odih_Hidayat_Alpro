import math

def hitung_lingkaran(r):
    if r <= 0:
        return "Jari-jari harus lebih besar dari 0"
    
    luas = math.pi * (r ** 2)
    keliling = 2 * math.pi * r
    return luas, keliling

if __name__ == "__main__":
    try:
        r = float(input("Masukkan panjang jari-jari lingkaran (r): "))
        hasil = hitung_lingkaran(r)
        
        if isinstance(hasil, tuple):
            luas, keliling = hasil
            print(f"Luas Lingkaran     : {luas:.2f}")
            print(f"Keliling Lingkaran : {keliling:.2f}")
        else:
            print(hasil)
    except ValueError:
        print("Input harus berupa angka.")