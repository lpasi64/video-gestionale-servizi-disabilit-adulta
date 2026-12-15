# Sintesi vocale di una frase: python3 tts.py "testo" uscita.mp3 it-IT-IsabellaNeural +6%
import asyncio, sys, os
ca = os.environ.get('SSL_CERT_FILE')
if ca:  # dietro un proxy con certificato proprio
    import certifi; certifi.where = lambda: ca
import edge_tts
px = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
async def m(): await edge_tts.Communicate(sys.argv[1], sys.argv[3], rate=sys.argv[4], proxy=px).save(sys.argv[2])
asyncio.run(m())
