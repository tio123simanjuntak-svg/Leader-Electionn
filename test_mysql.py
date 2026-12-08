import mysql.connector

try:
    db = mysql.connector.connect(
        host="k18",
        user="localhost",
        password="tugas akhir1",
        database="leader_election"
    )

    print("KONEKSI MYSQL BERHASIL!")

    db.close()

except mysql.connector.Error as err:
    print("KONEKSI MYSQL GAGAL!")
    print(err)