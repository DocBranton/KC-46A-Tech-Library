"""Synthetic CGM smoke tests. No operational technical data."""
import tempfile
import unittest
import subprocess
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

class ConversionTest(unittest.TestCase):
    def test_cleartext_vector_svg_and_png(self):
        from cgmkit import convert_bytes
        from cgmkit import svg
        data = b"BEGMF 'Synthetic'; MFVERSION 1; BEGPIC 'Geometry'; VDCEXT 0 0 100 100; BEGPICBODY; LINE 10 10 90 90; ENDPIC; ENDMF;"
        result = convert_bytes(data)
        self.assertTrue(result.ok, result.as_dict())
        self.assertEqual(result.encoding, "cleartext")
        self.assertEqual(result.picture_count, 1)
        self.assertTrue(result.document.pictures[0].has_vector, result.as_dict())
        root = ET.fromstring(svg.render(result.document, 0))
        self.assertTrue(root.tag.endswith("svg"))
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "synthetic.cgm"
            target = Path(tmp) / "synthetic.png"
            source.write_bytes(data)
            subprocess.run([sys.executable, "-m", "cgmkit", str(source), "--png", str(target)], check=True, timeout=30)
            self.assertEqual(target.read_bytes()[:8], b"\x89PNG\r\n\x1a\n")

if __name__ == "__main__":
    unittest.main()
