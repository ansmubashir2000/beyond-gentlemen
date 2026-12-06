BGM — Beyond Gentlemen  (FINAL)
================================

GITHUB PAR UPLOAD KAISE KAREIN
1. GitHub repo kholein -> "Add file" -> "Upload files".
2. Is folder ki SAARI cheezein drag karein: index.html, robots.txt, vercel.json aur "api" folder
   (api folder ke andar 3 files: _fs.js, product.js, sitemap.js). Purani sitemap.xml file repo se DELETE kar dein
   (ab sitemap automatic banti hai).
3. "Commit changes" dabayein. 1 minute mein Vercel khud live kar dega.

UPLOAD KE BAAD 2 MINUT KA CHECK
- https://beyondgentlemen.vercel.app/sitemap.xml kholein -> products ki list nazar aani chahiye.
- Koi product kholein, link copy karke WhatsApp par bhejein -> product ki photo/naam preview mein aana chahiye.
- Agar kuch gadbad lage: GitHub se sirf vercel.json delete kar dein, site pehle jaisi chalti rahegi.

ADMIN
- Footer mein "Admin Portal" ya  https://beyondgentlemen.vercel.app/#admin
- Products: "Featured" tick karein -> home page ke Featured Collection slider mein aa jayenge.
- "All Products" har visitor ko random order mein dikhte hain (Sort se Newest/Price bhi chun sakte hain).
- Analytics: Settings -> SEO mein Google Analytics ID (G-XXXX) daal sakte hain.

ZAROOR CHECK KAREIN (Firebase)
- Firestore Rules: products/settings sab ke liye READ, WRITE sirf admin login ke liye.
- Search Console mein sitemap.xml submit karein.
