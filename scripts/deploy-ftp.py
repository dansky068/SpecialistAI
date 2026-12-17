import ftplib
import hashlib
import io
import os
import uuid
from pathlib import Path

def main():
    host, user, password = (os.environ.get(k, "") for k in ("FTP_HOST", "FTP_USERNAME", "FTP_PASSWORD"))
    if not all((host, user, password)):
        raise SystemExit("Set FTP_HOST, FTP_USERNAME and FTP_PASSWORD in the test-hosting environment.")
    data = Path("index.html").read_bytes()
    suffix = uuid.uuid4().hex
    stage = ".wayfarer-stage-" + suffix
    backup = ".wayfarer-backup-" + suffix
    with ftplib.FTP(timeout=45) as ftp:
        ftp.connect(host, 21)
        ftp.login(user, password)
        ftp.cwd(os.environ.get("FTP_DIRECTORY") or "/")
        names = {name.rsplit("/", 1)[-1] for name in ftp.nlst()}
        if names.intersection({"index.php", "index.htm", "default.aspx", "default.html"}):
            raise SystemExit("Another default document exists. Review the target directory before deployment.")
        ftp.storbinary("STOR " + stage, io.BytesIO(data))
        downloaded = bytearray()
        ftp.retrbinary("RETR " + stage, downloaded.extend)
        if hashlib.sha256(downloaded).digest() != hashlib.sha256(data).digest():
            ftp.delete(stage)
            raise SystemExit("Upload checksum mismatch.")
        had_index = "index.html" in names
        if had_index:
            ftp.rename("index.html", backup)
        try:
            ftp.rename(stage, "index.html")
        except Exception:
            if had_index:
                ftp.rename(backup, "index.html")
            raise
    print("Deployment complete. Previous index backed up." if had_index else "Deployment complete.")

if __name__ == "__main__":
    main()
