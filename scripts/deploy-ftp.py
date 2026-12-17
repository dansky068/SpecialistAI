import ftplib
import hashlib
import io
import os
import uuid
from pathlib import Path

def main():
    host, user, password = (os.environ.get(k, "") for k in ("FTP_HOST", "FTP_USERNAME", "FTP_PASSWORD"))
    if not all((host, user, password)):
        raise SystemExit("Set FTP_HOST, FTP_USERNAME and FTP_PASSWORD.")
    base = os.environ.get("FTP_DIRECTORY") or "/"
    files = [Path(p) for p in ("api.php", "robots.txt", "sitemap.xml")]
    for folder in ("assets", "fonts", "photos", "maps", "journal", "rankings"):
        files.extend(p for p in Path(folder).rglob("*") if p.is_file())
    files.append(Path("index.html"))  # Publish entry point after all assets.
    with ftplib.FTP(timeout=90) as ftp:
        ftp.connect(host, 21)
        ftp.login(user, password)
        ftp.cwd(base)
        root = ftp.pwd()
        names = {n.rsplit("/", 1)[-1] for n in ftp.nlst()}
        if names.intersection({"index.php", "index.htm", "default.aspx", "default.html"}):
            raise SystemExit("Another default document exists in the target directory.")
        for path in files:
            ftp.cwd(root)
            for part in path.parent.parts:
                if part == ".":
                    continue
                try:
                    ftp.cwd(part)
                except ftplib.error_perm:
                    ftp.mkd(part)
                    ftp.cwd(part)
            names = {n.rsplit("/", 1)[-1] for n in ftp.nlst()}
            token = uuid.uuid4().hex
            stage = ".wayfarer-stage-" + token + path.suffix
            backup = ".wayfarer-backup-" + token + path.suffix
            data = path.read_bytes()
            ftp.storbinary("STOR " + stage, io.BytesIO(data))
            digest = hashlib.sha256()
            ftp.retrbinary("RETR " + stage, digest.update)
            if digest.digest() != hashlib.sha256(data).digest():
                ftp.delete(stage)
                raise SystemExit("Checksum mismatch: " + str(path))
            exists = path.name in names
            if exists:
                ftp.rename(path.name, backup)
            try:
                ftp.rename(stage, path.name)
            except Exception:
                if exists:
                    ftp.rename(backup, path.name)
                raise
            if exists and path.name != "index.html":
                ftp.delete(backup)
            print("Published:", path.as_posix())
    print("Deployment complete.")

if __name__ == "__main__":
    main()
