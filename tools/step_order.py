# Redesign of «رتّب جغرافياً»: tap cities in order, then undo or confirm.
import os, re, json

ART = json.loads("{\"map\": \"<svg viewBox=\\\"0 0 350 250\\\">\\n<circle cx=\\\"175\\\" cy=\\\"125\\\" r=\\\"119\\\" fill=\\\"none\\\" stroke=\\\"#806443\\\" stroke-width=\\\"1\\\"/>\\n<circle cx=\\\"175\\\" cy=\\\"125\\\" r=\\\"98\\\" fill=\\\"none\\\" stroke=\\\"#806443\\\" stroke-width=\\\"1\\\" stroke-dasharray=\\\"2 6\\\"/>\\n<polygon points=\\\"175.00,9.00 202.55,58.48 257.02,42.98 241.52,97.45 291.00,125.00 241.52,152.55 257.02,207.02 202.55,191.52 175.00,241.00 147.45,191.52 92.98,207.02 108.48,152.55 59.00,125.00 108.48,97.45 92.98,42.98 147.45,58.48\\\" fill=\\\"none\\\" stroke=\\\"#77503c\\\" stroke-width=\\\"1\\\" opacity=\\\".65\\\"/>\\n<g transform=\\\"translate(30 30) scale(.30)\\\"><path d=\\\"M642.0 253.0 L653.1 235.4 L651.8 209.0 L638.7 180.8 L642.6 142.0 L654.9 120.5 L699.0 111.5 L710.7 101.5 L731.7 77.0 L757.8 50.4 L757.5 48.5 L754.6 46.5 L754.8 41.1 L752.8 36.6 L755.0 29.8 L748.4 22.9 L746.3 24.2 L740.5 23.4 L741.7 18.2 L740.1 18.5 L737.7 22.8 L731.9 27.0 L728.4 31.7 L714.5 38.5 L691.7 44.0 L681.0 44.6 L670.5 48.1 L640.1 48.9 L634.6 50.9 L629.4 47.2 L606.2 43.1 L599.4 43.1 L595.7 45.4 L592.7 43.7 L588.4 43.6 L563.5 55.6 L552.1 58.0 L527.7 73.5 L515.0 77.0 L511.2 80.2 L489.0 90.6 L476.5 92.1 L453.3 97.4 L459.7 108.3 L480.2 129.6 L484.6 140.3 L486.1 139.9 L495.1 144.6 L499.9 156.2 L506.0 160.9 L506.4 164.4 L513.9 170.3 L516.2 176.7 L526.9 184.1 L530.4 184.5 L533.2 189.8 L544.3 195.7 L549.7 205.5 L575.7 229.8 L585.3 237.1 L608.4 245.8 L633.6 247.2 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M362.4 88.7 L353.9 79.8 L341.9 74.3 L336.5 72.3 L321.1 70.2 L314.9 71.1 L301.8 77.3 L298.7 81.1 L291.9 82.5 L272.3 91.4 L265.5 91.4 L257.9 93.7 L238.8 105.6 L216.8 102.2 L208.2 103.7 L203.9 102.4 L201.5 102.9 L198.3 107.5 L191.6 102.8 L194.6 94.6 L187.5 89.7 L182.8 87.2 L178.4 87.7 L167.9 85.0 L154.3 79.0 L154.6 83.4 L148.9 91.6 L150.3 97.0 L145.1 105.9 L146.3 115.5 L144.6 120.5 L141.4 123.3 L141.6 125.3 L145.2 136.6 L148.7 137.5 L149.3 142.2 L147.2 145.3 L151.7 144.6 L153.7 146.6 L157.8 146.4 L160.0 145.6 L159.6 144.3 L161.7 144.3 L163.9 148.6 L166.1 148.9 L166.8 151.6 L169.8 151.3 L169.9 155.6 L171.8 157.1 L170.5 159.9 L165.4 161.1 L163.3 166.6 L158.0 169.0 L162.8 173.7 L161.9 177.5 L164.4 179.2 L170.8 179.2 L172.3 182.6 L176.1 182.3 L174.6 190.2 L175.7 196.3 L176.8 196.0 L178.5 199.1 L182.4 199.3 L181.8 201.3 L184.2 203.4 L184.4 207.1 L187.6 208.9 L187.3 212.9 L191.5 211.2 L192.2 207.9 L195.6 208.4 L198.3 211.2 L201.4 209.8 L200.8 213.3 L203.1 214.0 L203.1 216.0 L200.0 217.8 L201.3 219.0 L199.6 220.4 L201.0 221.3 L201.3 225.4 L199.2 229.1 L202.7 230.3 L202.2 233.6 L204.0 234.7 L200.4 240.4 L205.2 241.5 L206.6 245.7 L208.9 244.7 L211.4 246.5 L213.4 244.4 L216.2 248.2 L220.2 246.2 L223.0 246.8 L221.8 249.1 L225.2 251.3 L227.5 250.2 L229.4 251.1 L229.1 247.5 L232.7 245.0 L239.9 249.8 L241.4 255.7 L252.0 257.2 L266.1 256.9 L266.0 254.7 L271.7 254.7 L274.0 259.5 L290.7 260.9 L318.2 267.5 L327.8 265.6 L320.2 259.4 L326.0 248.5 L326.4 243.4 L322.6 241.7 L322.4 239.4 L321.2 240.4 L316.2 238.5 L314.9 225.8 L311.0 222.3 L312.3 215.3 L309.7 214.5 L312.6 208.9 L306.5 209.2 L308.7 203.6 L315.6 195.2 L311.7 194.0 L310.3 188.5 L305.2 185.6 L305.5 181.2 L300.8 177.0 L300.7 175.3 L303.5 176.6 L304.9 175.0 L302.2 170.1 L303.5 165.6 L305.8 165.0 L306.5 160.9 L308.5 159.1 L308.6 155.2 L316.1 151.5 L324.1 152.6 L329.1 151.3 L331.5 153.9 L329.6 160.3 L334.9 162.7 L335.1 167.0 L338.0 168.2 L340.7 167.8 L341.1 164.2 L339.1 158.6 L347.5 157.2 L348.5 161.5 L350.0 161.3 L353.3 158.2 L350.2 156.0 L352.2 150.5 L354.7 150.8 L355.0 154.6 L361.1 151.5 L360.7 148.7 L362.8 147.5 L361.5 136.4 L364.5 133.7 L363.4 130.4 L366.0 126.4 L363.7 125.7 L363.4 123.6 L366.6 117.9 L365.5 115.8 L367.7 108.1 L368.7 105.7 L370.5 105.2 L368.9 103.9 L365.0 105.7 L364.4 103.7 L360.8 104.9 L361.4 109.2 L357.3 108.8 L356.1 100.6 L360.1 102.0 L365.5 99.7 L364.6 95.7 L361.6 93.4 L362.4 91.7 L361.5 88.9 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M327.8 265.6 L355.2 265.2 L386.5 268.8 L414.3 274.8 L418.5 274.6 L421.0 275.9 L421.6 279.4 L425.9 280.8 L468.0 218.5 L469.6 216.7 L474.1 217.4 L474.4 189.2 L482.5 181.4 L486.4 173.8 L488.6 172.4 L487.7 168.4 L489.1 164.7 L494.6 156.9 L494.6 144.3 L486.1 139.9 L484.6 140.3 L480.2 129.6 L459.7 108.3 L453.3 97.4 L436.5 99.0 L424.1 102.2 L402.2 97.3 L379.0 98.0 L370.8 96.4 L361.5 88.9 L362.4 91.7 L361.6 93.4 L364.6 95.7 L365.5 99.7 L360.1 102.0 L356.1 100.6 L357.3 108.8 L361.4 109.2 L360.8 104.9 L364.4 103.7 L365.0 105.7 L368.9 103.9 L370.5 105.2 L368.7 105.7 L367.7 108.1 L365.5 115.8 L366.6 117.9 L363.4 123.6 L363.7 125.7 L366.0 126.4 L363.4 130.4 L364.5 133.7 L361.5 136.4 L362.8 147.5 L360.7 148.7 L361.1 151.5 L355.0 154.6 L354.7 150.8 L352.2 150.5 L350.2 156.0 L353.3 158.2 L350.0 161.3 L348.5 161.5 L347.5 157.2 L339.1 158.6 L341.1 164.2 L340.7 167.8 L338.0 168.2 L335.1 167.0 L334.9 162.7 L329.6 160.3 L331.5 153.9 L329.1 151.3 L324.0 152.6 L316.2 151.5 L308.6 155.2 L308.5 159.1 L306.5 160.9 L305.8 165.0 L303.5 165.6 L302.2 170.1 L304.9 175.0 L303.4 176.6 L301.0 175.1 L300.5 176.5 L305.5 181.2 L304.5 182.6 L305.2 185.7 L310.6 188.9 L311.7 194.0 L315.6 195.2 L308.7 203.6 L306.5 209.2 L312.6 208.9 L309.7 214.5 L312.3 215.3 L311.0 222.3 L314.9 225.8 L316.2 238.5 L321.2 240.4 L322.4 239.4 L322.6 241.7 L326.4 243.4 L326.0 248.5 L320.2 259.4 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M153.7 146.6 L153.9 148.9 L157.0 150.2 L156.2 152.8 L157.6 155.0 L154.3 158.3 L150.6 158.3 L148.3 159.9 L144.7 157.9 L135.3 157.6 L132.7 161.8 L125.0 159.1 L125.3 163.2 L122.8 166.0 L125.0 177.0 L123.0 187.7 L119.3 188.8 L116.5 187.3 L114.4 188.9 L114.9 193.3 L108.8 192.5 L105.4 194.1 L102.1 200.5 L102.3 209.0 L100.8 211.6 L99.3 211.0 L98.6 214.7 L102.9 216.8 L104.9 219.7 L115.9 220.5 L117.1 218.4 L119.5 220.9 L119.5 223.9 L124.6 223.5 L126.4 227.6 L125.9 229.5 L123.7 229.9 L125.5 231.0 L124.7 237.7 L126.0 239.2 L124.6 241.9 L124.6 247.0 L130.0 247.7 L131.2 255.1 L133.1 255.3 L133.1 256.9 L138.5 260.6 L137.8 264.0 L144.8 262.3 L145.0 264.6 L150.5 265.6 L150.5 268.0 L154.3 264.4 L173.9 263.5 L175.7 264.8 L175.8 267.3 L177.6 267.9 L183.8 267.2 L188.7 260.9 L190.5 263.5 L197.1 263.7 L199.7 261.3 L199.7 256.2 L203.8 257.5 L205.9 250.8 L208.6 249.1 L210.0 245.8 L208.9 244.7 L206.6 245.7 L205.2 241.5 L200.4 240.4 L204.0 234.7 L202.2 233.6 L202.7 230.3 L199.2 229.1 L201.3 225.4 L201.0 221.3 L199.6 220.4 L201.3 219.0 L200.0 217.8 L203.1 216.0 L203.1 214.0 L200.8 213.3 L201.4 209.8 L198.3 211.2 L195.6 208.4 L192.2 207.9 L191.5 211.2 L187.3 212.9 L187.6 208.9 L184.4 207.1 L184.2 203.4 L181.8 201.3 L182.4 199.3 L178.5 199.1 L176.8 196.0 L175.7 196.3 L174.6 190.2 L176.1 182.3 L172.3 182.6 L170.8 179.2 L164.4 179.2 L161.9 177.5 L162.8 173.7 L158.0 169.0 L163.3 166.6 L165.4 161.1 L170.5 159.9 L171.8 157.1 L169.9 155.6 L169.8 151.3 L166.8 151.6 L166.1 148.9 L163.9 148.6 L161.7 144.3 L159.6 144.3 L160.0 145.6 L158.6 146.3 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M107.2 219.8 L104.9 219.7 L102.9 216.8 L98.6 214.7 L99.3 211.0 L97.1 206.5 L84.9 203.1 L85.3 197.5 L83.8 195.5 L76.1 198.3 L74.7 196.8 L70.3 204.7 L66.4 207.0 L62.3 206.7 L63.9 207.1 L67.4 220.2 L62.5 228.2 L59.5 229.9 L60.7 233.9 L60.0 238.1 L59.0 237.6 L57.4 240.4 L54.1 241.3 L56.5 241.1 L55.8 243.8 L59.8 247.0 L59.0 251.2 L63.4 251.6 L74.9 262.0 L75.4 281.1 L79.0 281.7 L79.8 283.4 L77.3 281.7 L80.3 285.1 L82.0 284.1 L84.5 286.8 L100.4 288.1 L106.9 283.8 L107.7 268.2 L104.7 262.1 L106.4 256.4 L107.2 240.9 L105.8 238.1 L106.5 233.0 L104.6 230.7 L105.2 228.8 L106.1 230.2 L108.2 230.0 L108.4 228.3 L109.0 230.1 L109.3 224.5 L110.3 224.2 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M209.7 246.2 L208.6 249.1 L205.9 250.8 L203.8 257.5 L199.7 256.2 L199.7 261.3 L197.1 263.7 L190.5 263.5 L188.7 260.9 L183.2 267.6 L177.6 267.9 L175.8 267.3 L175.7 264.8 L173.9 263.5 L167.1 263.3 L161.8 264.6 L154.3 264.4 L150.5 268.0 L150.5 265.6 L145.0 264.6 L144.8 262.3 L137.8 264.0 L138.5 260.6 L133.1 256.9 L133.1 255.3 L131.2 255.1 L130.0 247.7 L124.6 247.0 L124.6 241.9 L126.0 239.2 L124.7 237.7 L125.5 231.0 L123.7 229.9 L125.9 229.5 L126.4 227.6 L124.6 223.5 L119.5 223.9 L119.5 220.9 L117.1 218.4 L115.9 220.5 L107.2 219.8 L110.3 224.2 L109.3 224.5 L109.0 230.1 L108.4 228.3 L108.2 230.0 L106.1 230.2 L105.2 228.8 L104.6 230.7 L106.5 233.0 L105.8 238.1 L107.2 240.9 L106.4 256.4 L104.7 262.6 L107.7 268.2 L106.9 283.8 L108.7 285.2 L109.9 289.3 L111.7 302.4 L110.9 305.8 L109.1 306.8 L108.5 312.9 L99.8 315.9 L97.5 320.1 L102.7 318.3 L108.1 319.4 L111.4 323.2 L111.1 327.0 L114.8 327.4 L116.9 331.2 L117.9 330.8 L119.2 335.0 L121.6 332.6 L123.5 335.2 L132.2 331.7 L131.6 326.8 L134.4 326.3 L134.2 324.3 L136.4 322.7 L139.3 323.1 L137.7 326.4 L140.0 326.4 L141.8 330.4 L143.4 329.3 L143.5 326.9 L146.0 325.9 L147.3 327.2 L146.6 328.9 L152.1 328.9 L155.7 325.0 L159.1 323.5 L160.8 325.4 L161.8 324.2 L163.2 325.0 L164.5 323.1 L167.2 323.9 L172.8 320.3 L179.0 319.4 L184.2 325.8 L185.5 325.9 L185.5 331.6 L188.2 334.1 L198.2 328.2 L204.3 327.0 L205.3 328.3 L208.8 324.5 L212.1 325.0 L213.5 327.9 L218.5 327.6 L219.3 324.7 L221.2 324.2 L220.8 322.4 L225.9 319.5 L238.5 320.0 L246.2 324.7 L256.5 320.3 L261.5 312.7 L264.0 304.8 L274.0 303.1 L282.3 308.9 L284.3 311.5 L285.7 318.0 L294.1 324.0 L300.4 331.7 L303.9 328.4 L308.5 318.6 L311.3 315.8 L330.4 307.3 L331.3 305.6 L328.4 300.6 L329.2 298.5 L336.4 292.1 L340.2 285.1 L341.9 278.7 L341.1 265.5 L312.9 267.0 L290.7 260.9 L274.0 259.5 L271.7 254.7 L266.0 254.7 L266.1 256.9 L252.0 257.2 L241.4 255.7 L239.9 249.8 L232.7 245.0 L229.1 247.5 L229.4 251.1 L223.3 250.7 L221.8 249.1 L223.0 246.8 L220.4 246.2 L218.6 248.0 L215.1 247.9 L213.4 244.4 L211.8 246.3 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M533.8 436.5 L612.8 391.2 L626.2 359.8 L636.6 344.2 L634.5 299.5 L642.0 253.0 L633.6 247.2 L608.4 245.8 L585.3 237.1 L579.0 232.5 L558.7 215.0 L547.4 202.7 L544.3 195.7 L533.2 189.8 L530.4 184.5 L526.9 184.1 L516.2 176.7 L513.9 170.3 L506.4 164.4 L506.0 160.9 L499.9 156.2 L494.6 144.3 L494.6 156.9 L489.1 164.7 L487.7 168.4 L488.6 172.4 L486.4 173.8 L482.5 181.4 L474.4 189.2 L474.1 217.4 L469.6 216.7 L468.0 218.5 L425.9 280.8 L444.1 295.6 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M112.9 327.5 L111.1 327.0 L111.4 323.2 L108.1 319.4 L102.7 318.3 L97.5 320.1 L99.8 315.9 L108.5 312.9 L109.1 306.8 L111.0 305.6 L111.8 300.2 L108.4 284.7 L104.9 284.2 L100.4 288.1 L88.3 287.6 L84.5 286.8 L82.0 284.1 L80.3 285.1 L79.8 283.4 L76.3 282.1 L79.0 290.7 L75.8 294.1 L72.1 302.7 L71.5 309.0 L72.8 315.1 L71.1 317.6 L70.3 328.2 L80.9 362.4 L81.2 361.3 L83.7 362.1 L86.5 364.5 L95.0 363.7 L96.4 356.5 L98.5 355.2 L98.3 350.7 L104.9 344.5 L111.4 341.3 L113.0 337.4 L117.6 332.8 L115.8 332.2 L113.5 334.1 L111.6 333.4 L111.1 331.2 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M413.3 505.6 L533.8 436.5 L444.1 295.6 L431.5 284.3 L421.6 279.4 L419.7 275.1 L386.5 268.8 L355.2 265.2 L341.1 265.5 L341.9 278.7 L340.2 285.1 L336.4 292.1 L330.2 296.6 L328.4 300.6 L331.2 306.3 L329.2 308.6 L311.3 315.8 L308.5 318.6 L303.9 328.4 L300.4 331.7 L294.1 324.0 L285.7 318.0 L284.3 311.5 L282.3 308.9 L274.0 303.1 L271.9 303.2 L264.0 304.8 L261.5 312.7 L256.5 320.3 L246.2 324.7 L238.5 320.0 L225.9 319.5 L220.8 322.4 L221.2 324.2 L219.3 324.7 L218.5 327.6 L213.5 327.9 L212.1 325.0 L208.3 324.6 L205.3 328.3 L204.3 327.0 L198.2 328.2 L190.2 333.9 L188.2 334.1 L185.5 331.6 L185.5 325.9 L178.7 319.4 L172.8 320.3 L167.2 323.9 L164.5 323.1 L163.2 325.0 L161.8 324.2 L160.8 325.4 L159.1 323.5 L155.7 325.0 L152.1 328.9 L146.6 328.9 L147.3 327.2 L146.0 325.9 L143.5 326.9 L143.4 329.3 L141.8 330.4 L140.0 326.4 L137.7 326.4 L139.3 323.1 L136.4 322.7 L134.2 324.3 L134.4 326.3 L131.6 326.8 L132.2 331.7 L123.5 335.2 L121.6 332.6 L119.2 335.0 L117.9 330.8 L117.0 331.3 L117.2 330.0 L114.4 327.1 L112.9 327.5 L111.2 332.8 L113.5 334.1 L115.8 332.2 L117.6 332.8 L113.0 337.4 L111.4 341.3 L104.9 344.5 L98.3 350.7 L98.5 355.2 L96.4 356.5 L95.3 363.1 L101.2 364.4 L104.2 363.3 L106.8 364.8 L108.7 363.4 L113.5 364.2 L116.7 357.1 L119.3 357.8 L123.5 364.0 L128.0 366.0 L131.9 363.5 L131.0 369.2 L125.9 367.1 L126.9 373.2 L117.9 378.0 L118.1 380.3 L121.8 381.1 L127.0 379.5 L130.3 380.0 L131.9 385.5 L141.3 391.0 L141.4 394.3 L139.0 397.4 L142.5 404.6 L146.5 406.1 L143.7 409.7 L145.1 416.2 L153.0 415.2 L156.4 416.4 L166.9 414.2 L166.8 416.2 L169.6 416.7 L170.2 418.8 L173.4 421.1 L178.1 421.4 L182.6 428.2 L189.3 433.7 L183.5 438.9 L188.3 442.6 L190.6 442.6 L189.6 453.0 L219.9 454.1 L230.5 450.8 L233.3 451.4 L239.8 447.7 L249.9 447.1 L253.1 448.7 L253.2 455.1 L257.9 456.9 L393.0 476.2 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M413.3 505.6 L393.0 476.2 L257.9 456.9 L253.2 455.1 L253.1 448.7 L249.9 447.1 L239.8 447.7 L233.3 451.4 L230.5 450.8 L219.9 454.1 L189.6 453.0 L190.6 442.6 L188.3 442.6 L183.5 438.9 L189.3 433.7 L182.6 428.2 L178.1 421.4 L173.4 421.1 L170.2 418.8 L169.6 416.7 L166.8 416.2 L166.9 414.2 L156.4 416.4 L153.0 415.2 L146.4 416.6 L149.0 419.4 L145.9 421.4 L142.9 425.7 L143.0 427.6 L137.3 432.7 L136.3 438.1 L137.7 439.4 L135.9 439.0 L135.4 441.8 L134.6 439.0 L133.8 440.3 L127.9 438.2 L117.7 449.1 L112.9 457.7 L117.3 461.3 L121.7 461.7 L124.2 465.0 L122.6 468.4 L117.2 467.7 L109.0 464.1 L108.0 466.4 L104.3 467.4 L101.2 466.7 L99.7 464.1 L94.2 468.3 L90.2 468.4 L86.2 475.5 L84.5 475.0 L82.2 480.9 L79.9 482.8 L79.6 486.7 L75.7 490.8 L85.3 495.0 L89.5 500.1 L85.9 504.5 L80.3 505.0 L77.0 506.9 L77.6 513.2 L64.5 523.0 L63.4 527.9 L70.6 535.5 L68.7 537.8 L70.8 541.3 L74.5 539.7 L79.1 540.6 L78.7 547.8 L82.4 548.4 L81.8 553.6 L90.3 553.2 L91.9 548.8 L98.2 549.3 L102.3 545.9 L105.0 547.0 L107.9 538.8 L121.9 550.3 L125.0 549.1 L124.5 546.0 L130.5 539.5 L137.3 535.8 L141.1 540.5 L143.4 550.5 L158.2 549.2 L176.5 566.7 L192.5 567.7 L202.2 571.6 L217.0 574.1 L219.0 586.0 L237.7 617.3 L378.1 525.8 Z M105.3 504.7 L116.5 500.4 L120.6 502.3 L120.0 507.0 L115.8 514.6 L114.5 513.8 L112.8 515.0 L112.4 512.8 L111.1 513.7 L108.7 512.2 L104.8 513.6 L105.0 507.6 L103.8 506.4 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M81.8 553.6 L81.5 558.9 L77.3 569.3 L81.2 575.7 L82.6 582.0 L80.4 583.2 L78.7 581.5 L76.5 582.9 L76.8 587.0 L72.0 589.2 L67.3 594.0 L66.4 597.8 L59.7 603.3 L56.2 608.5 L61.9 605.0 L62.6 607.7 L64.6 608.6 L70.1 608.0 L76.3 609.5 L77.8 612.2 L81.1 613.8 L80.1 616.3 L86.8 618.5 L86.6 624.6 L90.4 628.6 L92.5 636.1 L101.8 636.0 L104.7 634.7 L125.3 652.9 L135.8 656.2 L138.1 646.4 L140.4 643.1 L137.3 637.1 L137.1 631.2 L134.9 629.5 L126.6 629.6 L125.2 623.4 L131.5 621.1 L132.0 618.0 L120.8 611.3 L122.6 606.9 L124.4 606.5 L122.3 592.8 L122.7 581.5 L128.2 575.5 L141.6 571.9 L139.5 567.1 L137.7 566.6 L134.9 558.9 L136.2 552.5 L143.4 550.5 L141.1 540.5 L136.4 535.9 L128.0 542.0 L124.5 546.0 L125.0 549.1 L121.9 550.3 L107.2 538.9 L105.0 547.0 L102.3 545.9 L98.2 549.3 L91.9 548.8 L90.3 553.2 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M143.4 550.5 L136.2 552.5 L135.0 557.6 L135.9 562.7 L141.6 571.9 L128.2 575.5 L122.7 581.5 L122.3 592.8 L124.4 606.5 L122.6 606.9 L120.8 611.3 L132.0 618.0 L131.5 621.1 L125.2 623.4 L126.6 629.6 L134.9 629.5 L137.1 631.2 L137.3 637.1 L140.4 643.1 L138.1 646.4 L136.0 656.3 L171.2 662.0 L237.7 617.3 L219.0 586.0 L217.9 574.6 L202.2 571.6 L192.5 567.7 L176.5 566.7 L157.8 549.0 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M63.4 527.9 L56.1 532.1 L53.1 532.0 L52.1 534.9 L46.9 538.7 L45.2 538.0 L42.8 539.1 L43.2 542.8 L46.1 541.8 L49.6 542.7 L47.7 545.0 L48.1 554.3 L46.3 558.0 L43.8 572.3 L43.5 585.4 L42.1 586.8 L45.3 591.4 L45.4 598.4 L46.5 598.7 L47.3 602.7 L44.4 613.6 L45.4 615.5 L48.5 614.5 L52.1 609.8 L56.2 608.5 L59.7 603.3 L64.3 600.3 L67.3 594.0 L72.0 589.2 L76.8 587.0 L76.5 582.9 L78.7 581.5 L80.4 583.2 L82.6 582.0 L81.2 575.7 L77.3 569.3 L81.6 558.5 L82.4 548.4 L78.7 547.8 L78.4 540.0 L74.5 539.7 L70.8 541.3 L68.7 537.8 L70.6 535.5 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><path d=\\\"M105.3 504.7 L103.8 506.4 L105.0 507.6 L104.8 513.6 L108.7 512.2 L111.1 513.7 L112.4 512.8 L112.8 515.0 L114.5 513.8 L115.8 514.6 L120.0 507.0 L120.6 502.3 L116.5 500.4 Z\\\" fill=\\\"#b9a779\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"4\\\" stroke-linejoin=\\\"round\\\"/><polyline points=\\\"205.65865957286405,161.80999420075477 149.95107057705945,196.69597677152797 162.95303157607987,299.4229660389701 93.71494658129404,623.0516014003133\\\" fill=\\\"none\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"9\\\" stroke-linejoin=\\\"round\\\"/><circle cx=\\\"205.65865957286405\\\" cy=\\\"161.80999420075477\\\" r=\\\"13\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#260f14\\\" stroke-width=\\\"4\\\"/><circle cx=\\\"149.95107057705945\\\" cy=\\\"196.69597677152797\\\" r=\\\"13\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#260f14\\\" stroke-width=\\\"4\\\"/><circle cx=\\\"162.95303157607987\\\" cy=\\\"299.4229660389701\\\" r=\\\"13\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#260f14\\\" stroke-width=\\\"4\\\"/><circle cx=\\\"93.71494658129404\\\" cy=\\\"623.0516014003133\\\" r=\\\"13\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#260f14\\\" stroke-width=\\\"4\\\"/></g>\\n</svg>\", \"compass\": \"<svg viewBox=\\\"0 0 240 240\\\">\\n <circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"116\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"2\\\"/>\\n <circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"108\\\" fill=\\\"none\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\".8\\\"/>\\n <circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"99\\\" fill=\\\"none\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1\\\"/>\\n <line x1=\\\"120.00\\\" y1=\\\"34.00\\\" x2=\\\"120.00\\\" y2=\\\"25.00\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"127.84\\\" y1=\\\"30.34\\\" x2=\\\"128.28\\\" y2=\\\"25.36\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"135.63\\\" y1=\\\"31.37\\\" x2=\\\"136.50\\\" y2=\\\"26.44\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"143.29\\\" y1=\\\"33.07\\\" x2=\\\"144.59\\\" y2=\\\"28.24\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"150.78\\\" y1=\\\"35.43\\\" x2=\\\"152.49\\\" y2=\\\"30.73\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"158.04\\\" y1=\\\"38.43\\\" x2=\\\"160.15\\\" y2=\\\"33.90\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"165.00\\\" y1=\\\"42.06\\\" x2=\\\"167.50\\\" y2=\\\"37.73\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"171.62\\\" y1=\\\"46.28\\\" x2=\\\"174.49\\\" y2=\\\"42.18\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"177.85\\\" y1=\\\"51.06\\\" x2=\\\"181.06\\\" y2=\\\"47.23\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"180.81\\\" y1=\\\"59.19\\\" x2=\\\"187.18\\\" y2=\\\"52.82\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"188.94\\\" y1=\\\"62.15\\\" x2=\\\"192.77\\\" y2=\\\"58.94\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"193.72\\\" y1=\\\"68.38\\\" x2=\\\"197.82\\\" y2=\\\"65.51\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"197.94\\\" y1=\\\"75.00\\\" x2=\\\"202.27\\\" y2=\\\"72.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"201.57\\\" y1=\\\"81.96\\\" x2=\\\"206.10\\\" y2=\\\"79.85\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"204.57\\\" y1=\\\"89.22\\\" x2=\\\"209.27\\\" y2=\\\"87.51\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"206.93\\\" y1=\\\"96.71\\\" x2=\\\"211.76\\\" y2=\\\"95.41\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"208.63\\\" y1=\\\"104.37\\\" x2=\\\"213.56\\\" y2=\\\"103.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"209.66\\\" y1=\\\"112.16\\\" x2=\\\"214.64\\\" y2=\\\"111.72\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"206.00\\\" y1=\\\"120.00\\\" x2=\\\"215.00\\\" y2=\\\"120.00\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"209.66\\\" y1=\\\"127.84\\\" x2=\\\"214.64\\\" y2=\\\"128.28\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"208.63\\\" y1=\\\"135.63\\\" x2=\\\"213.56\\\" y2=\\\"136.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"206.93\\\" y1=\\\"143.29\\\" x2=\\\"211.76\\\" y2=\\\"144.59\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"204.57\\\" y1=\\\"150.78\\\" x2=\\\"209.27\\\" y2=\\\"152.49\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"201.57\\\" y1=\\\"158.04\\\" x2=\\\"206.10\\\" y2=\\\"160.15\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"197.94\\\" y1=\\\"165.00\\\" x2=\\\"202.27\\\" y2=\\\"167.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"193.72\\\" y1=\\\"171.62\\\" x2=\\\"197.82\\\" y2=\\\"174.49\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"188.94\\\" y1=\\\"177.85\\\" x2=\\\"192.77\\\" y2=\\\"181.06\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"180.81\\\" y1=\\\"180.81\\\" x2=\\\"187.18\\\" y2=\\\"187.18\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"177.85\\\" y1=\\\"188.94\\\" x2=\\\"181.06\\\" y2=\\\"192.77\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"171.62\\\" y1=\\\"193.72\\\" x2=\\\"174.49\\\" y2=\\\"197.82\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"165.00\\\" y1=\\\"197.94\\\" x2=\\\"167.50\\\" y2=\\\"202.27\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"158.04\\\" y1=\\\"201.57\\\" x2=\\\"160.15\\\" y2=\\\"206.10\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"150.78\\\" y1=\\\"204.57\\\" x2=\\\"152.49\\\" y2=\\\"209.27\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"143.29\\\" y1=\\\"206.93\\\" x2=\\\"144.59\\\" y2=\\\"211.76\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"135.63\\\" y1=\\\"208.63\\\" x2=\\\"136.50\\\" y2=\\\"213.56\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"127.84\\\" y1=\\\"209.66\\\" x2=\\\"128.28\\\" y2=\\\"214.64\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"120.00\\\" y1=\\\"206.00\\\" x2=\\\"120.00\\\" y2=\\\"215.00\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"112.16\\\" y1=\\\"209.66\\\" x2=\\\"111.72\\\" y2=\\\"214.64\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"104.37\\\" y1=\\\"208.63\\\" x2=\\\"103.50\\\" y2=\\\"213.56\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"96.71\\\" y1=\\\"206.93\\\" x2=\\\"95.41\\\" y2=\\\"211.76\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"89.22\\\" y1=\\\"204.57\\\" x2=\\\"87.51\\\" y2=\\\"209.27\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"81.96\\\" y1=\\\"201.57\\\" x2=\\\"79.85\\\" y2=\\\"206.10\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"75.00\\\" y1=\\\"197.94\\\" x2=\\\"72.50\\\" y2=\\\"202.27\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"68.38\\\" y1=\\\"193.72\\\" x2=\\\"65.51\\\" y2=\\\"197.82\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"62.15\\\" y1=\\\"188.94\\\" x2=\\\"58.94\\\" y2=\\\"192.77\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"59.19\\\" y1=\\\"180.81\\\" x2=\\\"52.82\\\" y2=\\\"187.18\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"51.06\\\" y1=\\\"177.85\\\" x2=\\\"47.23\\\" y2=\\\"181.06\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"46.28\\\" y1=\\\"171.62\\\" x2=\\\"42.18\\\" y2=\\\"174.49\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"42.06\\\" y1=\\\"165.00\\\" x2=\\\"37.73\\\" y2=\\\"167.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"38.43\\\" y1=\\\"158.04\\\" x2=\\\"33.90\\\" y2=\\\"160.15\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"35.43\\\" y1=\\\"150.78\\\" x2=\\\"30.73\\\" y2=\\\"152.49\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"33.07\\\" y1=\\\"143.29\\\" x2=\\\"28.24\\\" y2=\\\"144.59\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"31.37\\\" y1=\\\"135.63\\\" x2=\\\"26.44\\\" y2=\\\"136.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"30.34\\\" y1=\\\"127.84\\\" x2=\\\"25.36\\\" y2=\\\"128.28\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"34.00\\\" y1=\\\"120.00\\\" x2=\\\"25.00\\\" y2=\\\"120.00\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"30.34\\\" y1=\\\"112.16\\\" x2=\\\"25.36\\\" y2=\\\"111.72\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"31.37\\\" y1=\\\"104.37\\\" x2=\\\"26.44\\\" y2=\\\"103.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"33.07\\\" y1=\\\"96.71\\\" x2=\\\"28.24\\\" y2=\\\"95.41\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"35.43\\\" y1=\\\"89.22\\\" x2=\\\"30.73\\\" y2=\\\"87.51\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"38.43\\\" y1=\\\"81.96\\\" x2=\\\"33.90\\\" y2=\\\"79.85\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"42.06\\\" y1=\\\"75.00\\\" x2=\\\"37.73\\\" y2=\\\"72.50\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"46.28\\\" y1=\\\"68.38\\\" x2=\\\"42.18\\\" y2=\\\"65.51\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"51.06\\\" y1=\\\"62.15\\\" x2=\\\"47.23\\\" y2=\\\"58.94\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"59.19\\\" y1=\\\"59.19\\\" x2=\\\"52.82\\\" y2=\\\"52.82\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"1.7\\\"/><line x1=\\\"62.15\\\" y1=\\\"51.06\\\" x2=\\\"58.94\\\" y2=\\\"47.23\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"68.38\\\" y1=\\\"46.28\\\" x2=\\\"65.51\\\" y2=\\\"42.18\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"75.00\\\" y1=\\\"42.06\\\" x2=\\\"72.50\\\" y2=\\\"37.73\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"81.96\\\" y1=\\\"38.43\\\" x2=\\\"79.85\\\" y2=\\\"33.90\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"89.22\\\" y1=\\\"35.43\\\" x2=\\\"87.51\\\" y2=\\\"30.73\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"96.71\\\" y1=\\\"33.07\\\" x2=\\\"95.41\\\" y2=\\\"28.24\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"104.37\\\" y1=\\\"31.37\\\" x2=\\\"103.50\\\" y2=\\\"26.44\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><line x1=\\\"112.16\\\" y1=\\\"30.34\\\" x2=\\\"111.72\\\" y2=\\\"25.36\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\"0.8\\\"/><circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"81\\\" fill=\\\"none\\\" stroke=\\\"#b9a779\\\" stroke-width=\\\".8\\\"/>\\n <polygon points=\\\"120.00,44.00 135.31,83.04 173.74,66.26 156.96,104.69 196.00,120.00 156.96,135.31 173.74,173.74 135.31,156.96 120.00,196.00 104.69,156.96 66.26,173.74 83.04,135.31 44.00,120.00 83.04,104.69 66.26,66.26 104.69,83.04\\\" fill=\\\"none\\\" stroke=\\\"#b9a779\\\" opacity=\\\".45\\\"/>\\n <circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"43\\\" fill=\\\"none\\\" stroke=\\\"#b9a779\\\" opacity=\\\".65\\\"/>\\n <g transform=\\\"rotate(0 120 120)\\\"><path d=\\\"M120 44 L120 120 L105 120Z\\\" fill=\\\"#4a151e\\\"/><path d=\\\"M120 44 L120 120 L135 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 44 L135 120 L120 135 L105 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(45 120 120)\\\"><path d=\\\"M120 72 L120 120 L109 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 72 L120 120 L131 120Z\\\" fill=\\\"#b9a779\\\"/><path d=\\\"M120 72 L131 120 L120 131 L109 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(90 120 120)\\\"><path d=\\\"M120 44 L120 120 L105 120Z\\\" fill=\\\"#4a151e\\\"/><path d=\\\"M120 44 L120 120 L135 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 44 L135 120 L120 135 L105 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(135 120 120)\\\"><path d=\\\"M120 72 L120 120 L109 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 72 L120 120 L131 120Z\\\" fill=\\\"#b9a779\\\"/><path d=\\\"M120 72 L131 120 L120 131 L109 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(180 120 120)\\\"><path d=\\\"M120 44 L120 120 L105 120Z\\\" fill=\\\"#4a151e\\\"/><path d=\\\"M120 44 L120 120 L135 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 44 L135 120 L120 135 L105 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(225 120 120)\\\"><path d=\\\"M120 72 L120 120 L109 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 72 L120 120 L131 120Z\\\" fill=\\\"#b9a779\\\"/><path d=\\\"M120 72 L131 120 L120 131 L109 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(270 120 120)\\\"><path d=\\\"M120 44 L120 120 L105 120Z\\\" fill=\\\"#4a151e\\\"/><path d=\\\"M120 44 L120 120 L135 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 44 L135 120 L120 135 L105 120Z\\\" opacity=\\\"0\\\"/></g><g transform=\\\"rotate(315 120 120)\\\"><path d=\\\"M120 72 L120 120 L109 120Z\\\" fill=\\\"#e0d3b5\\\"/><path d=\\\"M120 72 L120 120 L131 120Z\\\" fill=\\\"#b9a779\\\"/><path d=\\\"M120 72 L131 120 L120 131 L109 120Z\\\" opacity=\\\"0\\\"/></g><circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"7\\\" fill=\\\"#fbf9f4\\\" stroke=\\\"#4a151e\\\" stroke-width=\\\"2\\\"/><circle cx=\\\"120\\\" cy=\\\"120\\\" r=\\\"2.5\\\" fill=\\\"#4a151e\\\"/></svg>\"}")

JS = r'''
function lmGo(tag, props, ...children) {
 const p = Object.assign({}, props || {});
 const key = p.key;
 delete p.key;
 if (children.length === 1) p.children = children[0];
 else if (children.length > 1) p.children = children;
 return key === undefined ? q.jsx(tag, p) : q.jsx(tag, p, key);
}
function lmGoSvg(d, size=18) {
 return lmGo('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
   ...d.split('|').map((part,k)=>lmGo('path',{key:k,d:part})));
}
function LmOrderSetup({count,max,onCount,onStart,onBack}) {
 const choices=[5,10,15,20].filter(n=>n<=Math.max(5,max));
 l.useEffect(()=>{if(!choices.includes(count))onCount(choices.includes(10)?10:choices[0]);window.scrollTo(0,0);},[]);
 return lmGo('main',{className:'lmgo lmgo-setup',dir:'rtl','aria-label':'رتّب جغرافياً'},
  lmGo('div',{className:'lmgo-setup-top'},
   lmGo('button',{type:'button',className:'lmgo-back',onClick:onBack},'رجوع',lmGo('span',{'aria-hidden':true},' →'))),
  lmGo('section',{className:'lmgo-setup-panel'},
   lmGo('div',{className:'lmgo-art'},
    lmGo('div',{className:'lmgo-art-inner'},
     lmGo('div',{className:'lmgo-art-frame','aria-hidden':true}),
     lmGo('div',{className:'lmgo-map',role:'img','aria-label':'خريطة سوريا',dangerouslySetInnerHTML:{__html:__MAP__}}),
     lmGo('div',{className:'lmgo-compass','aria-hidden':true},
      lmGo('span',{className:'lmgo-north'},'N'),
      lmGo('div',{dangerouslySetInnerHTML:{__html:__COMPASS__}})))),
   lmGo('div',{className:'lmgo-setup-body'},
    lmGo('h1',{className:'lmgo-title'},'رتّب جغرافياً'),
    lmGo('p',{className:'lmgo-intro'},'اعرف مواقع مدن سوريا واتجاهاتها.',lmGo('br'),'كل جولة رحلة جديدة بين المدن.'),
    lmGo('div',{className:'lmgo-steps'},
     ['اختر عدد الأسئلة','رتّب المدن','اجمع نقاطك'].flatMap((label,k)=>{
       const step=lmGo('div',{key:'s'+k,className:'lmgo-step'},lmGo('span',null,k+1),lmGo('span',null,label));
       return k===0?[step]:[lmGo('span',{key:'a'+k,className:'lmgo-step-arrow','aria-hidden':true},lmGoSvg('M20 12H4m6-6-6 6 6 6',16)),step];
     })),
    lmGo('div',{className:'lmgo-count-label'},lmGo('span',null,'عدد الأسئلة'),lmGo('span',{className:'lmgo-muted'},'4 مدن في كل سؤال')),
    lmGo('div',{className:'lmgo-counts',role:'group','aria-label':'عدد الأسئلة'},
     choices.map(n=>lmGo('button',{key:n,type:'button','data-count':n,className:count===n?'is-active':'','aria-pressed':count===n,onClick:()=>onCount(n)},n))),
    lmGo('button',{type:'button',className:'lmgo-primary lmgo-start',onClick:onStart},'ابدأ الجولة',lmGoSvg('M20 12H4m6-6-6 6 6 6',21)),
    lmGo('p',{className:'lmgo-footer'},
      lmGoSvg('M12 22s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z|M12 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',17),
      lmGo('span',null,'من شمال سوريا إلى جنوبها، ومن شرقها إلى غربها')))));
}

function ag({count,onCorrect,onDone,onExit,soundOn,onToggleSound}) {
 const [items,setItems]=l.useState(null);
 const [index,setIndex]=l.useState(0);
 const [picked,setPicked]=l.useState([]);
 const [score,setScore]=l.useState(0);
 const [answers,setAnswers]=l.useState([]);
 const [revealed,setRevealed]=l.useState(false);
 const [failed,setFailed]=l.useState(false);
 const pickedRef=l.useRef([]);
 const lockedRef=l.useRef(false);
 const nextRef=l.useRef(false);
 const rootRef=l.useRef(null);
 const [clockTime,setClockTime]=l.useState({index:0,left:15});
 const timerRef=l.useRef(null);
 const timeoutRef=l.useRef(null);

 l.useEffect(()=>{
   let alive=true;
   vd().then(data=>{
     if(!alive)return;
     const ids=ro('atlas:order',data.order.map((e,t)=>'order-'+t),count);
     setItems(ids.map(id=>data.order[Number(id.slice(6))]).filter(Boolean));
   }).catch(()=>{if(alive)setFailed(true);});
   return ()=>{alive=false;};
 },[count]);

 l.useEffect(()=>{
   window.scrollTo(0,0);
   if(rootRef.current)rootRef.current.scrollTop=0;
 },[index]);

 l.useEffect(()=>{
   if(!items||!items[index]||revealed)return;
   if(!timerRef.current||timerRef.current.index!==index){
     timerRef.current={index:index,deadline:Date.now()+15000};
   }
   const tick=()=>{
     if(lockedRef.current){window.clearInterval(timer);return;}
     const left=Math.max(0,(timerRef.current.deadline-Date.now())/1000);
     setClockTime({index:index,left:left});
     if(left<=0){
       window.clearInterval(timer);
       if(timeoutRef.current)timeoutRef.current();
     }
   };
   const timer=window.setInterval(tick,80);
   const deadline=window.setTimeout(tick,Math.max(0,timerRef.current.deadline-Date.now()));
   return ()=>{window.clearInterval(timer);window.clearTimeout(deadline);};
 },[items,index,revealed]);

 if(!items||!items[index]) {
   return lmGo('main',{className:'lmgo lmgo-loading',dir:'rtl'},
     lmGo('p',{role:'status'},failed?'تعذّر تحميل التحدي. حاول مرة أخرى.':'جارٍ تجهيز التحدي…'),
     lmGo('button',{type:'button',className:'lmgo-secondary',onClick:onExit},'رجوع'));
 }

 const item=items[index];
 const east=item.direction==='east-west'||item.direction==='west-east';
 const ascending=item.direction==='south-north'||item.direction==='west-east';
 const axis=east?'lon':'lat';
 const hasCoords=!!item.coords&&item.items.every(city=>item.coords[city]&&Number.isFinite(item.coords[city][axis]));
 const correctOrder=hasCoords?[...item.items].sort((a,b)=>ascending?item.coords[a][axis]-item.coords[b][axis]:item.coords[b][axis]-item.coords[a][axis]):item.answer;
 const direction=east?(ascending?'من الغرب إلى الشرق':'من الشرق إلى الغرب'):(ascending?'من الجنوب إلى الشمال':'من الشمال إلى الجنوب');
 const instruction=ascending?(east?'ابدأ بالمدينة الأكثر غرباً، وانتهِ بالأكثر شرقاً':'ابدأ بالمدينة الأكثر جنوباً، وانتهِ بالأكثر شمالاً'):
   (east?'ابدأ بالمدينة الأكثر شرقاً، وانتهِ بالأكثر غرباً':'ابدأ بالمدينة الأكثر شمالاً، وانتهِ بالأكثر جنوباً');
 const last=answers[answers.length-1];

 function remainingTime(){
   const t=timerRef.current;
   return !t||t.index!==index?15:Math.max(0,(t.deadline-Date.now())/1000);
 }
 function expire(){
   if(lockedRef.current)return false;
   if(remainingTime()>0)return false;
   lockedRef.current=true;
   Ci();ia();
   setClockTime({index:index,left:0});
   setRevealed(true);
   setAnswers(v=>[...v,{prompt:item.q,chosen:'انتهى الوقت',correct:correctOrder.join('، '),ok:false,timedOut:true,explanation:item.fact}]);
   return true;
 }
 timeoutRef.current=expire;
 function updatePicked(next){pickedRef.current=next;setPicked(next);}
 function choose(city){
   if(lockedRef.current||expire()||pickedRef.current.includes(city)||!item.items.includes(city))return;
   na();
   updatePicked([...pickedRef.current,city]);
 }
 function undo(){
   if(lockedRef.current||expire()||!pickedRef.current.length)return;
   updatePicked(pickedRef.current.slice(0,-1));
 }
 function confirm(){
   const chosen=pickedRef.current;
   if(lockedRef.current||chosen.length!==item.items.length)return;
   if(expire())return;
   lockedRef.current=true;
   setClockTime({index:index,left:remainingTime()});
   const ok=chosen.length===correctOrder.length&&chosen.every((city,k)=>city===correctOrder[k]);
   if(ok){Si();ra();onCorrect();setScore(v=>v+1);}else{Ci();ia();}
   setRevealed(true);
   setAnswers(v=>[...v,{prompt:item.q,chosen:chosen.join('، '),correct:correctOrder.join('، '),ok:ok,explanation:item.fact}]);
 }
 function next(){
   if(!lockedRef.current||nextRef.current)return;
   nextRef.current=true;
   if(index+1>=items.length){onDone(score,answers);return;}
   lockedRef.current=false;
   nextRef.current=false;
   updatePicked([]);
   setRevealed(false);
   setClockTime({index:index+1,left:15});
   setIndex(index+1);
 }
 function slotState(k){
   if(!revealed||picked[k]===undefined)return '';
   return picked[k]===correctOrder[k]?' is-correct':' is-wrong';
 }
 const completed=index+(revealed?1:0);
 const timeLeft=clockTime.index===index?clockTime.left:15;
 return lmGo('main',{ref:rootRef,className:'lmgo lmgo-play'+(revealed?' is-revealed':''),dir:'rtl','aria-label':'رتّب جغرافياً','data-question':item.q},
   lmGo('header',{className:'lm-head',dir:'rtl'},
     lmGo('div',{className:'lm-head-bg','aria-hidden':true}),
     lmGo('div',{className:'lm-head-side'},
       lmGo('button',{type:'button',className:'lm-head-back',onClick:onExit,'aria-label':'رجوع'},lmGo('span',{'aria-hidden':true},'→')),
       lmGo('span',{className:'lm-head-count'},'سؤال ',lmGo('bdi',{dir:'ltr'},index+1),' من ',lmGo('bdi',{dir:'ltr'},items.length))),
     lmGo('div',{className:'lm-head-side lm-head-end'},
       lmGo('span',{className:'lm-head-score',dir:'ltr','aria-label':'النتيجة '+score},lmGoSvg('m5 12 4.5 4.5L19 7',22),lmGo('bdi',{dir:'ltr'},score)),
       lmGo('i',{className:'lm-head-sep','aria-hidden':true}),
       lmGo('button',{type:'button',className:'lm-head-sound',onClick:onToggleSound,'aria-pressed':!!soundOn,'aria-label':soundOn?'كتم المؤثرات الصوتية':'تشغيل المؤثرات الصوتية'},
         lmGoSvg(soundOn?'M11 5 6 9H3v6h3l5 4z|M15.5 8.5a5 5 0 0 1 0 7|M18.5 5.5a9 9 0 0 1 0 13':'M11 5 6 9H3v6h3l5 4z|m16 9 5 6|m21 9-5 6',24))),
      lmGo('div',{className:'lm-head-time'},
        lmGo('div',{className:'lm-time-row',role:'timer','aria-label':'الوقت المتبقي '+Math.ceil(timeLeft),
            'data-time-left':timeLeft.toFixed(3)},
          lmGo('div',{className:'lm-time-track'},lmGo('div',{className:'lm-time-fill'+(timeLeft>0&&timeLeft<=3?' is-urgent':''),style:{width:(timeLeft/15*100)+'%'}})),
          lmGo('div',{className:'lm-time-num',dir:'ltr'},String(Math.ceil(timeLeft)))))),
   lmGo('section',{className:'lmgo-prompt'},
     lmGo('h1',null,'اضغط على المدن بالترتيب'),
     lmGo('p',null,instruction)),
   !revealed&&lmGo('div',{className:'lmgo-section'},
     lmGo('span',{'aria-live':'polite'},'اخترت '+picked.length+' من '+item.items.length+' مدن'),
     lmGo('span',{className:'lmgo-muted'},'اضغط للترتيب')),
   lmGo('div',{className:'choices lmgo-grid'},
     item.items.map((city,k)=>{
       const pos=picked.indexOf(city);
       const state=pos<0?'':slotState(pos);
       const faceState=revealed?(state===' is-correct'?' correct':state===' is-wrong'?' wrong':' dim'):'';
       const ok=state===' is-correct';
       return lmGo('button',{key:city,type:'button',className:'choice lmgo-city'+(pos>=0?' is-selected':'')+state+faceState,'data-city':city,
         disabled:revealed,'aria-pressed':pos>=0,style:{animationDelay:(k*24)+'ms'},
         'aria-label':city+(pos>=0?'، الترتيب '+(pos+1):'')+(state?(ok?'، صحيح':'، خطأ'):''),
         onClick:()=>choose(city)},
         lmGo('span',{className:'choice-top'},
           revealed&&state?
             lmGo('span',{className:'choice-mark lmgo-mark','aria-hidden':true},ok?'✓':'✕'):
             (pos>=0?lmGo('span',{className:'choice-number lmgo-number'},pos+1):null),
           revealed&&state&&lmGo('span',{className:'choice-verdict','aria-hidden':true},ok?'صحيح':'خطأ')),
         lmGo('span',{className:'choice-label'},
           lmGo('span',{className:'choice-name-ar lmgo-city-name'},city)));
     })),
    lmGo('section',{className:'lmgo-sequence'},
      lmGo('div',{className:'lmgo-section'},lmGo('span',null,'ترتيبك'),lmGo('span',{className:'lmgo-muted lmgo-direction'},direction)),
      lmGo('ol',{className:'lmgo-slots',dir:'rtl',style:{'--lmgo-progress':Math.max(0,picked.length-1)},'aria-label':'ترتيبك، '+direction},
        item.items.map((_,k)=>{
          const city=picked[k],state=slotState(k);
          const filled=city!==undefined;
          const ok=state===' is-correct';
          return lmGo('li',{key:k,value:k+1,className:'lmgo-slot'+(filled?' is-filled':' is-empty')+(!filled&&k===picked.length?' is-next':'')+state+(picked[k+1]!==undefined?' next-filled':''),
              'data-city':filled?city:'','data-position':k+1},
            lmGo('span',{className:'lmgo-slot-number',dir:'ltr','aria-label':'الترتيب '+(k+1)},lmGo('span',{className:'lmgo-digit','data-digit':String(k+1)},String(k+1))),
            lmGo('div',{className:'lmgo-slot-card'},
              lmGo('span',{className:'lmgo-slot-name'},filled?city:(k===picked.length?(k===0?'اختر المدينة الأولى':'اختر المدينة التالية'):'المدينة '+(k+1))),
              revealed&&lmGo('span',{className:'lmgo-slot-status'},
                lmGo('span',null,ok?'صحيح':'خطأ'),
                lmGo('span',{className:'lmgo-slot-mark','aria-hidden':true},ok?'✓':'✕'))));
        }))),
    revealed&&lmGo('section',{className:'lmgo-result',role:'status'},
      lmGo('p',{className:'lmgo-verdict '+(last&&last.ok?'is-correct':'is-wrong')},
        last&&last.ok?'✓ ترتيب صحيح':'✕ ترتيب غير صحيح'),
      lmGo('div',{className:'lmgo-section lmgo-correct-label'},
        lmGo('span',null,'الترتيب الصحيح'),lmGo('span',{className:'lmgo-muted lmgo-direction'},direction)),
      lmGo('ol',{className:'lmgo-correct',dir:'rtl','aria-label':'الترتيب الصحيح، '+direction},
        correctOrder.map((city,k)=>lmGo('li',{key:city,value:k+1,'data-city':city},
          lmGo('span',{className:'lmgo-correct-number',dir:'ltr'},lmGo('span',{className:'lmgo-digit','data-digit':String(k+1)},String(k+1))),
          lmGo('span',null,city))))),
   revealed?
     lmGo('div',{className:'lmgo-actions lmgo-actions-next'},
       lmGo('button',{type:'button',className:'lmgo-primary lmgo-next',onClick:next},index+1>=items.length?'عرض النتيجة':'السؤال التالي')):
     lmGo('div',{className:'lmgo-actions'},
       lmGo('button',{type:'button',className:'lmgo-secondary lmgo-undo',disabled:!picked.length,onClick:undo},'تراجع'),
       lmGo('button',{type:'button',className:'lmgo-primary lmgo-confirm',disabled:picked.length!==item.items.length,onClick:confirm},'تأكيد الترتيب'))
 );
}
'''

CSS = r'''/* ===== lm: geographic ordering redesign ===== */
#root main.lmgo{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:12px;width:100%;max-width:480px;min-height:100dvh;height:100dvh;max-height:100dvh;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box;direction:rtl;text-align:right;color:#260f14;background-color:#F6F6F6;background-image:linear-gradient(rgba(246,246,246,.35),rgba(246,246,246,.35)),url(/syrian-gov-bg-tile.png);background-size:auto,390px auto;background-repeat:repeat;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;letter-spacing:0;animation:none}
#root main.lmgo,#root main.lmgo *{font-family:"Najwa Arabic",sans-serif!important;font-weight:400!important;font-synthesis:none;box-sizing:border-box}
#root main.lmgo>*{flex:none}
#root main.lmgo button{margin:0;font:inherit;letter-spacing:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#root main.lmgo button:focus-visible{outline:3px solid #988561;outline-offset:2px}
#root main.lmgo button:disabled{cursor:default}
#root main.lmgo h1,#root main.lmgo p,#root main.lmgo ol{margin:0;padding:0}
#root main.lmgo .lmgo-muted{color:#6c5144;font-size:14px}
#root main.lmgo .lmgo-primary,#root main.lmgo .lmgo-secondary{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:8px 16px;border-radius:12px;font-size:21px;line-height:1.3;width:100%}
#root main.lmgo .lmgo-primary{background:#4a151e;color:#fbf9f4;border:1px solid #4a151e}
#root main.lmgo .lmgo-secondary{background:#fbf9f4;color:#4a151e;border:1px solid #988561}
#root main.lmgo .lmgo-primary:disabled{background:#edebe0;color:#988561;border-color:#b9a779}
#root main.lmgo .lmgo-secondary:disabled{color:#988561;border-color:#b9a779;opacity:.65}

#root main.lmgo .lmgo-setup-top{display:flex;justify-content:flex-start;padding:0 4px}
#root main.lmgo .lmgo-back{min-height:36px;padding:4px 16px;border:1px solid #b9a779;border-radius:30px;background:#fbf9f4;color:#260f14;font-size:16px}
#root main.lmgo .lmgo-setup-panel{display:flex;flex:1;flex-direction:column;overflow:hidden;padding:8px;background:#fbf9f4;border:1px solid #b9a779;border-radius:110px 110px 22px 22px / 60px 60px 22px 22px;box-shadow:0 6px 20px #260f1415}
#root main.lmgo .lmgo-art{position:relative;flex:none;width:100%;aspect-ratio:350/265;overflow:hidden;background:linear-gradient(180deg,#4a151e,#260f14);border-bottom:1.5px solid #988561;border-radius:100px 100px 18px 18px / 54px 54px 18px 18px}
#root main.lmgo .lmgo-art-inner{position:absolute;inset:0;direction:ltr}
#root main.lmgo .lmgo-art-frame{position:absolute;inset:8px;border:1px solid #988561;border-radius:100px 100px 16px 16px / 52px 52px 16px 16px;pointer-events:none;z-index:1}
#root main.lmgo .lmgo-map{position:absolute;top:3%;left:0;width:100%}
#root main.lmgo .lmgo-map svg{display:block;width:100%;height:auto}
#root main.lmgo .lmgo-compass{position:absolute;right:4.3%;bottom:5.7%;width:29.4%}
#root main.lmgo .lmgo-compass svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 5px 7px #260f1470)}
#root main.lmgo .lmgo-north{position:absolute;z-index:2;left:50%;top:-19%;transform:translateX(-50%);width:41%;aspect-ratio:42/25;border-radius:20px;background:#fbf9f4;color:#4a151e;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1}
#root main.lmgo .lmgo-setup-body{display:flex;flex:1;flex-direction:column;justify-content:space-evenly;gap:12px;padding:16px 8px 4px;text-align:center}
#root main.lmgo .lmgo-title{font-size:34px;line-height:1.3;color:#4a151e;text-align:center}
#root main.lmgo .lmgo-intro{font-size:17px;line-height:1.45;color:#6c5144;text-align:center;margin-top:-6px}
#root main.lmgo .lmgo-steps{display:flex;align-items:center;justify-content:space-between;gap:2px;min-height:84px;padding:12px 4px;background:#edebe0;border:1px solid #b9a779;border-radius:15px}
#root main.lmgo .lmgo-step{display:flex;flex:1;flex-direction:column;align-items:center;gap:7px;font-size:14px;white-space:nowrap;color:#260f14}
#root main.lmgo .lmgo-step>span:first-child{display:flex;align-items:center;justify-content:center;width:27px;height:27px;border:1px solid #b9a779;border-radius:50%;background:#fbf9f4;color:#4a151e;font-size:15px;line-height:1}
#root main.lmgo .lmgo-step-arrow{display:flex;color:#988561}
#root main.lmgo .lmgo-count-label,#root main.lmgo .lmgo-section{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px;line-height:1.4;text-align:right;color:#260f14}
#root main.lmgo .lmgo-counts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;direction:rtl}
#root main.lmgo .lmgo-counts button{height:53px;border:1px solid #b9a779;border-radius:14px;background:#fbf9f4;color:#4a151e;font-size:23px;padding:0}
#root main.lmgo .lmgo-counts button.is-active{background:#4a151e;border-color:#4a151e;color:#fbf9f4;box-shadow:0 0 0 3px #edebe0}
#root main.lmgo .lmgo-start{min-height:58px;font-size:23px;background:linear-gradient(180deg,#4a151e,#260f14)}
#root main.lmgo .lmgo-footer{display:flex;align-items:center;justify-content:center;gap:6px;text-align:center;color:#6c5144;font-size:14px;line-height:1.5}

#root main.lmgo .lm-head{margin:0}
#root main.lmgo .lmgo-prompt{padding:14px;text-align:center;background:#fbf9f4;border:1px solid #b9a779;border-radius:16px}
#root main.lmgo .lmgo-prompt h1{font-size:23px;line-height:1.4;color:#260f14}
#root main.lmgo .lmgo-prompt p{font-size:16px;line-height:1.5;color:#988561;margin-top:5px}
/* Vertical ordered timeline, numbered from top to bottom on the right. */
#root main.lmgo .lmgo-sequence{width:calc(100% + 8px);margin:2px -4px 0;padding:0;background:transparent;border:0;overflow:visible;direction:rtl}
#root main.lmgo .lmgo-sequence>.lmgo-section{padding:0 4px;align-items:center}
#root main.lmgo .lmgo-direction{color:#4a151e;font-size:15px;white-space:nowrap}
#root main.lmgo .lmgo-slots{--lmgo-gap:11px;--lmgo-row:58px;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--lmgo-gap);list-style:none;margin:10px 0 0;padding:0;direction:rtl;width:100%;overflow:visible}
#root main.lmgo .lmgo-slot{position:relative;isolation:isolate;display:grid;grid-template-columns:30px minmax(0,1fr);column-gap:14px;align-items:center;align-self:stretch;height:var(--lmgo-row);min-height:0;width:100%;min-width:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;color:#260f14;text-align:right;box-shadow:none;aspect-ratio:auto;direction:rtl;list-style:none}
#root main.lmgo .lmgo-slot:before{content:"";position:absolute;right:13.5px;top:50%;width:3px;height:0;background:#b9a779;z-index:0;pointer-events:none}
#root main.lmgo .lmgo-slot:not(:last-child):before{height:calc(100% + var(--lmgo-gap))}
#root main.lmgo .lmgo-slot.next-filled:before{background:#4a151e}
#root main.lmgo .lmgo-slot:last-child:before{display:none}
#root main.lmgo .lmgo-slot:after{content:"";position:absolute;right:30px;top:50%;width:14px;height:2px;margin-top:-1px;background:#b9a779;z-index:0;pointer-events:none}
#root main.lmgo .lmgo-slot.is-filled:after{background:#4a151e}
#root main.lmgo .lmgo-slot-number{position:relative;z-index:2;grid-column:1;grid-row:1;display:flex;align-items:center;justify-content:center;width:30px;height:30px;margin:0;padding:0;border:1px solid #4a151e;border-radius:50%;background:#4a151e;color:#fbf9f4;font-size:16px;line-height:1;font-variant-numeric:lining-nums tabular-nums;text-align:center;direction:ltr}
#root main.lmgo .lmgo-slot-card{position:relative;z-index:1;grid-column:2;grid-row:1;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;height:100%;min-width:0;padding:0 16px;border:1px solid #b9a779;border-radius:16px;background:#edebe0;box-shadow:inset 0 3px 0 #4a151e;color:#260f14;direction:rtl;text-align:right}
#root main.lmgo .lmgo-slot-name{font-size:19px;line-height:1.3;max-width:100%;min-width:0;text-align:right;overflow-wrap:normal;word-break:normal}
#root main.lmgo .lmgo-slot.is-empty .lmgo-slot-card{background:#fbf9f4;border:1px dashed #b9a779;box-shadow:none;color:#988561}
#root main.lmgo .lmgo-slot.is-empty .lmgo-slot-name{font-size:16px;color:#988561}
#root main.lmgo .lmgo-slot.is-empty .lmgo-slot-number{background:#edebe0;border-color:#b9a779;color:#988561}
#root main.lmgo .lmgo-slot.is-next .lmgo-slot-card{border:1px dashed #988561;background:#fbf9f4}
#root main.lmgo .lmgo-slot.is-next .lmgo-slot-name{color:#4a151e}
#root main.lmgo .lmgo-slot.is-next .lmgo-slot-number{border-color:#988561;color:#4a151e;background:#fbf9f4}
#root main.lmgo .lmgo-slot-status{display:flex;align-items:center;justify-content:center;gap:6px;flex:none;font-size:15px;line-height:1}
#root main.lmgo .lmgo-slot-mark{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-size:16px;line-height:1}
#root main.lmgo .lmgo-slot.is-correct .lmgo-slot-card{background:#b9a779;border-color:#988561;box-shadow:none;color:#260f14}
#root main.lmgo .lmgo-slot.is-wrong .lmgo-slot-card{background:#4a151e;border-color:#4a151e;box-shadow:none;color:#fbf9f4}
#root main.lmgo .lmgo-slot.is-correct .lmgo-slot-number{background:#b9a779;border-color:#988561;color:#260f14}
#root main.lmgo .lmgo-slot.is-wrong .lmgo-slot-number{background:#4a151e;border-color:#4a151e;color:#fbf9f4}
#root main.lmgo .lmgo-slot.is-correct .lmgo-slot-mark{background:#260f14;color:#fbf9f4}
#root main.lmgo .lmgo-slot.is-wrong .lmgo-slot-mark{background:#fbf9f4;color:#4a151e}
#root main.lmgo .lmgo-actions{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:auto;padding-top:2px;direction:rtl}
#root main.lmgo .lmgo-actions-next{grid-template-columns:1fr}
@media(min-height:800px){
 #root main.lmgo-play:not(.is-revealed) .lmgo-slots{--lmgo-gap:12px}
 #root main.lmgo-play:not(.is-revealed) .lmgo-slots{--lmgo-row:60px}
}
@media(max-height:760px){
 #root main.lmgo-play .lmgo-slots{--lmgo-gap:7px;margin-top:7px}
 #root main.lmgo-play .lmgo-slots{--lmgo-row:46px}
}
#root main.lmgo.is-revealed{gap:8px}
#root main.lmgo.is-revealed .lmgo-prompt{padding:7px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#root main.lmgo.is-revealed .lmgo-prompt h1{font-size:18px}
#root main.lmgo.is-revealed .lmgo-prompt p{font-size:14px;margin-top:0;color:#4a151e}
#root main.lmgo.is-revealed .lmgo-sequence .lmgo-slots{--lmgo-gap:7px;margin-top:7px}
#root main.lmgo.is-revealed .lmgo-sequence .lmgo-slots{--lmgo-row:44px}
#root main.lmgo.is-revealed .lmgo-slot-number{width:28px;height:28px;justify-self:center}
#root main.lmgo.is-revealed .lmgo-slot-name{font-size:17px}
#root main.lmgo .lmgo-result{display:grid;grid-template-columns:1fr;gap:7px;padding:9px 10px 10px;background:#fbf9f4;border:1px solid #b9a779;border-radius:16px;width:calc(100% + 8px);margin:0 -4px;direction:rtl}
#root main.lmgo .lmgo-verdict{margin:0;padding:3px 10px;text-align:center;font-size:17px;line-height:1.4;border-radius:10px}
#root main.lmgo .lmgo-verdict.is-correct{background:#b9a779;color:#260f14}
#root main.lmgo .lmgo-verdict.is-wrong{background:#4a151e;color:#fbf9f4}
#root main.lmgo .lmgo-correct-label{margin:0;font-size:16px}
#root main.lmgo .lmgo-correct-label .lmgo-direction{font-size:14px}
#root main.lmgo .lmgo-correct{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 8px;list-style:none;margin:0;padding:0;direction:rtl}
#root main.lmgo .lmgo-correct li{display:flex;align-items:center;gap:7px;min-width:0;padding:2px 7px;background:#edebe0;border-radius:9px;font-size:16px;line-height:1.3;color:#260f14;list-style:none}
#root main.lmgo .lmgo-correct-number{display:inline-flex;align-items:center;justify-content:center;flex:none;width:21px;height:21px;border-radius:50%;background:#fbf9f4;border:1px solid #b9a779;color:#4a151e;font-size:13px;line-height:1;direction:ltr}
#root main.lmgo-loading{align-items:center;justify-content:center;text-align:center}
#root main.lmgo-loading button{width:auto;min-width:140px}

@media(max-height:760px){
 #root main.lmgo-setup{gap:8px;padding-top:8px}
 #root main.lmgo .lmgo-setup-body{gap:9px;padding-top:10px}
 #root main.lmgo-play{gap:8px}
}
@media(max-width:350px){
 #root main.lmgo{padding-left:8px;padding-right:8px}
 #root main.lmgo .lmgo-slot-name{font-size:15px}
 #root main.lmgo .lmgo-step{font-size:12px}
 #root main.lmgo .lmgo-sequence .lmgo-slots{--lmgo-gap:6px}
 #root main.lmgo .lmgo-title{font-size:29px}
 #root main.lmgo .lm-head-count{font-size:18px}
}
/* City options reuse the answer-option classes of وجوه الدولة. */
#root main.lmgo .choices.lmgo-grid{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:10px;width:calc(100% + 8px);margin:0 -4px;padding:0}
#root main.lmgo button.choice.lmgo-city{min-width:0;aspect-ratio:auto;text-align:right;color:#260f14;letter-spacing:0;width:100%;min-height:89.5px;box-shadow:none;background:#edebe0;border:1px solid #cbbd9f;border-top:4px solid #4a151e;border-radius:16px;display:flex;flex-direction:column;align-items:stretch;justify-content:normal;gap:6px;padding:8px 10px 10px;font-size:14px;line-height:1.35;opacity:1;transition:transform .16s cubic-bezier(.22,1,.36,1)}
#root main.lmgo .lmgo-city .lmgo-city-name,#root main.lmgo .lmgo-city .choice-number,#root main.lmgo .lmgo-city .choice-mark,#root main.lmgo .lmgo-city .choice-verdict{max-width:100%;overflow-wrap:normal;word-break:normal;line-height:inherit}
#root main.lmgo .lmgo-city .choice-verdict{line-height:1.2}
#root main.lmgo .lmgo-city .choice-mark{font-size:1.25rem;line-height:1}
#root main.lmgo button.choice.lmgo-city.is-correct{color:#260f14;background:#b9a779;border-color:#260f14 #988561 #988561}
#root main.lmgo button.choice.lmgo-city.is-wrong{color:#fbf9f4;background:#4a151e;border-color:#b9a779}
#root main.lmgo button.choice.lmgo-city:active:not(:disabled){transform:scale(.97)}
@media(max-width:719px){
 #root main.lmgo button.choice.lmgo-city{border-radius:16px;gap:4px;min-height:85.5px;padding:7px 8px 8px;font-size:14px}
}
@media(max-width:350px){
 #root main.lmgo .choices.lmgo-grid{width:100%;margin:0}
}
@media(prefers-reduced-motion:reduce){
 #root main.lmgo button.choice.lmgo-city{animation:none}
}
/* Consistent, centered numbers for the geographic ordering timeline. */
#root main.lmgo .lmgo-sequence .lmgo-slots{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:repeat(4,var(--lmgo-row));gap:var(--lmgo-gap);align-items:stretch;padding:0;border:0;box-sizing:border-box}
#root main.lmgo .lmgo-sequence .lmgo-slots:before{content:"";position:absolute;right:14px;left:auto;top:calc(var(--lmgo-row) / 2);bottom:calc(var(--lmgo-row) / 2);width:2px;height:auto;margin:0;padding:0;border:0;background:linear-gradient(to bottom,#4a151e 0%,#4a151e calc(var(--lmgo-progress,0) * 100% / 3),#b9a779 calc(var(--lmgo-progress,0) * 100% / 3),#b9a779 100%);z-index:0;pointer-events:none}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot{position:relative;isolation:auto;display:grid;grid-template-columns:30px minmax(0,1fr);grid-template-rows:minmax(0,1fr);align-items:center;column-gap:14px;height:var(--lmgo-row);min-height:0;max-height:none;margin:0;padding:0;border:0;opacity:1;transform:none}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot:before{content:none;display:none}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot:after{right:15px;width:29px;height:2px;top:calc(50% - 1px);margin:0;z-index:0}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-card{grid-column:2;grid-row:1;align-self:stretch;height:100%;margin:0;min-height:0}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-number{position:absolute;right:0;left:auto;top:50%;bottom:auto;transform:translateY(-50%);z-index:2;width:30px;min-width:30px;max-width:30px;height:30px;min-height:30px;max-height:30px;aspect-ratio:1/1;border-radius:50%;box-sizing:border-box;display:flex;flex-direction:row;align-items:center;justify-content:center;margin:0;padding:0 0 2px;border:1px solid #4a151e;background:#4a151e;color:#fbf9f4;box-shadow:none;opacity:1;filter:none;font-family:"Najwa Arabic",sans-serif!important;font-size:20px;font-weight:400!important;line-height:1;letter-spacing:0;font-variant-numeric:lining-nums tabular-nums;text-align:center;direction:ltr;vertical-align:middle}
#root main.lmgo .lmgo-sequence .lmgo-slots .lmgo-slot.is-empty .lmgo-slot-number{background:#fbf9f4;border-color:#b9a779;color:#4a151e;opacity:1}
#root main.lmgo .lmgo-correct .lmgo-correct-number{display:flex;align-items:center;justify-content:center;flex:0 0 24px;align-self:center;width:24px;min-width:24px;height:24px;aspect-ratio:1/1;box-sizing:border-box;margin:0;padding:1px 0 0;border:1px solid #b9a779;border-radius:50%;background:#fbf9f4;color:#4a151e;opacity:1;font-size:16px;line-height:1;letter-spacing:0;font-variant-numeric:lining-nums tabular-nums;text-align:center;direction:ltr}
#root main.lmgo .lmgo-digit{display:block;flex:none;margin:0;padding:0;line-height:1;text-align:center;direction:ltr;font-variant-numeric:lining-nums tabular-nums;letter-spacing:0;color:inherit;opacity:1;position:relative}
#root main.lmgo .lmgo-digit[data-digit="1"]{left:.5px}

@media(max-width:350px){
 #root main.lmgo.lmgo-play .lmgo-sequence .lmgo-slots{--lmgo-gap:6px}
}

/* Fit the ordering game, including answer feedback, into the dynamic viewport. */
#root main.lmgo.lmgo-play.lmgo-play{--fit-gap:clamp(4.1px, calc(-7.585px + 1.887vh), 10px);--fit-gap:clamp(4.1px, calc(-7.585px + 1.887dvh), 10px);position:relative;height:100vh;height:100vh;height:100dvh;min-height:0;max-height:100vh;max-height:100vh;max-height:100dvh;gap:var(--fit-gap);padding:calc(env(safe-area-inset-top,0px) + clamp(4.1px, calc(-7.585px + 1.887vh), 10px)) 12px calc(env(safe-area-inset-bottom,0px) + clamp(4.92px, calc(-9.102px + 2.264vh), 12px));padding:calc(env(safe-area-inset-top,0px) + clamp(4.1px, calc(-7.585px + 1.887dvh), 10px)) 12px calc(env(safe-area-inset-bottom,0px) + clamp(4.92px, calc(-9.102px + 2.264dvh), 12px));overflow-x:hidden;overflow-y:auto;justify-content:flex-start}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head{height:calc(clamp(27.06px, calc(0.279px + 4.906vh), 46px) + clamp(18.04px, calc(-3.17px + 3.774vh), 32px));height:calc(clamp(27.06px, calc(0.279px + 4.906dvh), 46px) + clamp(18.04px, calc(-3.17px + 3.774dvh), 32px));grid-template-rows:clamp(27.06px, calc(0.279px + 4.906vh), 46px) clamp(18.04px, calc(-3.17px + 3.774vh), 32px);grid-template-rows:clamp(27.06px, calc(0.279px + 4.906dvh), 46px) clamp(18.04px, calc(-3.17px + 3.774dvh), 32px);margin:0;padding:0}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-side:not(.lm-head-end){padding-right:clamp(13.12px, calc(0.898px + 2.264vh), 22px);padding-right:clamp(13.12px, calc(0.898px + 2.264dvh), 22px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-end{padding-left:clamp(13.12px, calc(0.898px + 2.264vh), 22px);padding-left:clamp(13.12px, calc(0.898px + 2.264dvh), 22px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-count{font-size:clamp(15.6px, calc(9.449px + 1.132vh), 20px);font-size:clamp(15.6px, calc(9.449px + 1.132dvh), 20px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-score{font-size:clamp(14.95px, calc(5.932px + 1.509vh), 20px);font-size:clamp(14.95px, calc(5.932px + 1.509dvh), 20px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-score svg{width:clamp(13.94px, calc(4.415px + 1.887vh), 22px);width:clamp(13.94px, calc(4.415px + 1.887dvh), 22px);height:clamp(13.94px, calc(4.415px + 1.887vh), 22px);height:clamp(13.94px, calc(4.415px + 1.887dvh), 22px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-sound svg{width:clamp(14.76px, calc(2.898px + 2.264vh), 24px);width:clamp(14.76px, calc(2.898px + 2.264dvh), 24px);height:clamp(14.76px, calc(2.898px + 2.264vh), 24px);height:clamp(14.76px, calc(2.898px + 2.264dvh), 24px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-back{height:28px}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-head-time{display:flex;align-items:center;padding:0 clamp(13.12px, calc(-4.136px + 3.019vh), 24px) clamp(4.1px, calc(-2.551px + 1.132vh), 8px);padding:0 clamp(13.12px, calc(-4.136px + 3.019dvh), 24px) clamp(4.1px, calc(-2.551px + 1.132dvh), 8px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-time-num{font-size:clamp(13.65px, calc(6.449px + 1.132vh), 17px);font-size:clamp(13.65px, calc(6.449px + 1.132dvh), 17px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-head .lm-time-track{height:clamp(4.1px, calc(-0.034px + 0.755vh), 7px);height:clamp(4.1px, calc(-0.034px + 0.755dvh), 7px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-q-photo{flex:1 1 0%;min-height:0;height:auto;width:100%;margin:0;padding:clamp(3.28px, calc(-11.102px + 2.264vh), 10px) 0;padding:clamp(3.28px, calc(-11.102px + 2.264dvh), 10px) 0;display:flex;align-items:center;justify-content:center;overflow:hidden;container-type:size}
#root main.lmgo.lmgo-play.lmgo-play >.lm-q-photo .lm-place-figure{display:flex;align-items:center;justify-content:center;flex:none;width:auto;height:100%;max-width:calc(100% - 16px);max-height:100%;margin:0 auto;padding:0;border-width:clamp(1.64px, calc(-0.517px + 0.377vh), 3px);border-width:clamp(1.64px, calc(-0.517px + 0.377dvh), 3px);border-radius:clamp(9.02px, calc(-1.585px + 1.887vh), 16px);border-radius:clamp(9.02px, calc(-1.585px + 1.887dvh), 16px)}
#root main.lmgo.lmgo-play.lmgo-play >.lm-q-photo .lm-place-figure img{display:block;width:auto;height:100%;max-width:100%;max-height:100%;min-width:0;min-height:0;object-fit:contain;margin:0 auto}
#root main.lmgo.lmgo-play.lmgo-play >.lm-q-photo .lm-place-figure .lm-place-ph{width:100%;height:100%;max-height:100%;min-width:100px}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-prompt{padding:clamp(3.28px, calc(-16.136px + 3.019vh), 12px) clamp(8.2px, calc(-0.068px + 1.509vh), 14px);padding:clamp(3.28px, calc(-16.136px + 3.019dvh), 12px) clamp(8.2px, calc(-0.068px + 1.509dvh), 14px);text-align:center}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-prompt h1{font-size:clamp(16.25px, calc(5.415px + 1.887vh), 23px);font-size:clamp(16.25px, calc(5.415px + 1.887dvh), 23px);line-height:1.2}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-prompt p{font-size:clamp(13px, calc(5.449px + 1.132vh), 16px);font-size:clamp(13px, calc(5.449px + 1.132dvh), 16px);line-height:1.25;margin-top:clamp(0.82px, calc(-6.551px + 1.132vh), 4px);margin-top:clamp(0.82px, calc(-6.551px + 1.132dvh), 4px)}
#root main.lmgo.lmgo-play.lmgo-play  .lmgo-section{font-size:clamp(13px, calc(2.932px + 1.509vh), 17px);font-size:clamp(13px, calc(2.932px + 1.509dvh), 17px);line-height:1.2;margin:0;padding:0}
#root main.lmgo.lmgo-play.lmgo-play .lmgo-muted{font-size:clamp(13px, calc(10.483px + 0.377vh), 14px);font-size:clamp(13px, calc(10.483px + 0.377dvh), 14px)}
#root main.lmgo.lmgo-play.lmgo-play .lmgo-direction{font-size:clamp(13px, calc(7.966px + 0.755vh), 15px);font-size:clamp(13px, calc(7.966px + 0.755dvh), 15px)}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(4.1px, calc(-7.585px + 1.887vh), 10px);gap:clamp(4.1px, calc(-7.585px + 1.887dvh), 10px)}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid button.choice.lmgo-city{height:clamp(42.64px, calc(-23.509px + 11.321vh), 82px);height:clamp(42.64px, calc(-23.509px + 11.321dvh), 82px);min-height:0;max-height:none;padding:clamp(2.46px, calc(-7.068px + 1.509vh), 7px) clamp(6.56px, calc(2.966px + 0.755vh), 10px) clamp(2.46px, calc(-9.585px + 1.887vh), 8px);padding:clamp(2.46px, calc(-7.068px + 1.509dvh), 7px) clamp(6.56px, calc(2.966px + 0.755dvh), 10px) clamp(2.46px, calc(-9.585px + 1.887dvh), 8px);gap:clamp(0.82px, calc(-6.551px + 1.132vh), 4px);gap:clamp(0.82px, calc(-6.551px + 1.132dvh), 4px);justify-content:center;line-height:1.15;border-radius:clamp(9.84px, calc(1.932px + 1.509vh), 16px);border-radius:clamp(9.84px, calc(1.932px + 1.509dvh), 16px);font-size:clamp(14.3px, calc(7.449px + 1.132vh), 18px);font-size:clamp(14.3px, calc(7.449px + 1.132dvh), 18px)}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-top{height:clamp(13.94px, calc(-5.653px + 3.396vh), 26px);height:clamp(13.94px, calc(-5.653px + 3.396dvh), 26px);min-height:0;flex:none;gap:4px}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-number{width:clamp(14.76px, calc(-2.136px + 3.019vh), 26px);width:clamp(14.76px, calc(-2.136px + 3.019dvh), 26px);height:clamp(14.76px, calc(-2.136px + 3.019vh), 26px);height:clamp(14.76px, calc(-2.136px + 3.019dvh), 26px);font-size:clamp(13px, calc(10.483px + 0.377vh), 14px);font-size:clamp(13px, calc(10.483px + 0.377dvh), 14px);line-height:1;padding:0}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-mark{width:clamp(13.94px, calc(-5.653px + 3.396vh), 26px);width:clamp(13.94px, calc(-5.653px + 3.396dvh), 26px);height:clamp(13.94px, calc(-5.653px + 3.396vh), 26px);height:clamp(13.94px, calc(-5.653px + 3.396dvh), 26px);font-size:clamp(13px, calc(0.415px + 1.887vh), 18px);font-size:clamp(13px, calc(0.415px + 1.887dvh), 18px);line-height:1;padding:0}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-verdict{font-size:clamp(13px, calc(7.966px + 0.755vh), 15px);font-size:clamp(13px, calc(7.966px + 0.755dvh), 15px);line-height:1}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-label{display:block;min-width:0;flex:none;margin:0;padding:0}
#root main.lmgo.lmgo-play.lmgo-play >.choices.lmgo-grid .lmgo-city .choice-name-ar.lmgo-city-name{font-size:clamp(14.3px, calc(7.449px + 1.132vh), 18px);font-size:clamp(14.3px, calc(7.449px + 1.132dvh), 18px);line-height:1.2;white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence{margin-top:0}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence>.lmgo-section{padding:0 4px}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slots{--lmgo-gap:clamp(4.1px, calc(-10.102px + 2.264vh), 11px);--lmgo-gap:clamp(4.1px, calc(-10.102px + 2.264dvh), 11px);--lmgo-row:clamp(29.52px, calc(-16.857px + 7.925vh), 57px);--lmgo-row:clamp(29.52px, calc(-16.857px + 7.925dvh), 57px);--lmgo-dot:clamp(22.14px, calc(19.449px + 1.132vh), 30px);--lmgo-dot:clamp(22.14px, calc(19.449px + 1.132dvh), 30px);grid-template-rows:repeat(4,var(--lmgo-row));margin:clamp(2.46px, calc(-12.102px + 2.264vh), 9px) 0 0;margin:clamp(2.46px, calc(-12.102px + 2.264dvh), 9px) 0 0}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-number{width:var(--lmgo-dot);min-width:var(--lmgo-dot);max-width:var(--lmgo-dot);height:var(--lmgo-dot);min-height:var(--lmgo-dot);max-height:var(--lmgo-dot);right:calc((30px - var(--lmgo-dot))/2);top:50%;transform:translateY(-50%);font-size:clamp(15.6px, calc(9.449px + 1.132vh), 20px);font-size:clamp(15.6px, calc(9.449px + 1.132dvh), 20px);padding-bottom:2px}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-card{padding:0 clamp(9.84px, calc(1.932px + 1.509vh), 16px);padding:0 clamp(9.84px, calc(1.932px + 1.509dvh), 16px);border-radius:clamp(9.02px, calc(-1.585px + 1.887vh), 16px);border-radius:clamp(9.02px, calc(-1.585px + 1.887dvh), 16px);white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slot-name{font-size:clamp(14.3px, calc(4.932px + 1.509vh), 19px);font-size:clamp(14.3px, calc(4.932px + 1.509dvh), 19px);line-height:1.15}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slot.is-empty .lmgo-slot-name{font-size:clamp(13.65px, calc(8.966px + 0.755vh), 16px);font-size:clamp(13.65px, calc(8.966px + 0.755dvh), 16px)}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slot-status{font-size:clamp(13px, calc(7.966px + 0.755vh), 15px);font-size:clamp(13px, calc(7.966px + 0.755dvh), 15px);gap:4px}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slot-mark{width:clamp(14.76px, calc(2.898px + 2.264vh), 24px);width:clamp(14.76px, calc(2.898px + 2.264dvh), 24px);height:clamp(14.76px, calc(2.898px + 2.264vh), 24px);height:clamp(14.76px, calc(2.898px + 2.264dvh), 24px);font-size:clamp(13px, calc(5.449px + 1.132vh), 16px);font-size:clamp(13px, calc(5.449px + 1.132dvh), 16px)}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-actions{gap:clamp(4.92px, calc(-4.068px + 1.509vh), 10px);gap:clamp(4.92px, calc(-4.068px + 1.509dvh), 10px);padding-top:0;margin-top:auto}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-actions .lmgo-primary,#root main.lmgo.lmgo-play.lmgo-play >.lmgo-actions .lmgo-secondary{height:clamp(31.16px, calc(2.762px + 5.283vh), 52px);height:clamp(31.16px, calc(2.762px + 5.283dvh), 52px);min-height:0;padding:clamp(1.64px, calc(-13.102px + 2.264vh), 8px) clamp(8.2px, calc(-5.102px + 2.264vh), 16px);padding:clamp(1.64px, calc(-13.102px + 2.264dvh), 8px) clamp(8.2px, calc(-5.102px + 2.264dvh), 16px);font-size:clamp(14.95px, calc(3.415px + 1.887vh), 21px);font-size:clamp(14.95px, calc(3.415px + 1.887dvh), 21px);line-height:1.2;border-radius:clamp(8.2px, calc(4.966px + 0.755vh), 12px);border-radius:clamp(8.2px, calc(4.966px + 0.755dvh), 12px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed{gap:clamp(3.28px, calc(-6.068px + 1.509vh), 8px);gap:clamp(3.28px, calc(-6.068px + 1.509dvh), 8px);padding:calc(env(safe-area-inset-top,0px) + clamp(3.28px, calc(-11.102px + 2.264vh), 10px)) 12px calc(env(safe-area-inset-bottom,0px) + clamp(3.28px, calc(-16.136px + 3.019vh), 12px));padding:calc(env(safe-area-inset-top,0px) + clamp(3.28px, calc(-11.102px + 2.264dvh), 10px)) 12px calc(env(safe-area-inset-bottom,0px) + clamp(3.28px, calc(-16.136px + 3.019dvh), 12px))}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-prompt{display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:nowrap;padding:clamp(2.46px, calc(-9.585px + 1.887vh), 8px) clamp(6.56px, calc(-2.068px + 1.509vh), 12px);padding:clamp(2.46px, calc(-9.585px + 1.887dvh), 8px) clamp(6.56px, calc(-2.068px + 1.509dvh), 12px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-prompt h1{font-size:clamp(13px, calc(-2.102px + 2.264vh), 19px);font-size:clamp(13px, calc(-2.102px + 2.264dvh), 19px);line-height:1.2;white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-prompt p{font-size:13px;line-height:1.2;margin:0;white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.choices.lmgo-grid{gap:clamp(2.46px, calc(-9.585px + 1.887vh), 8px);gap:clamp(2.46px, calc(-9.585px + 1.887dvh), 8px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.choices.lmgo-grid button.choice.lmgo-city{height:clamp(37.72px, calc(-14.408px + 9.057vh), 70px);height:clamp(37.72px, calc(-14.408px + 9.057dvh), 70px);padding:clamp(1.64px, calc(-5.551px + 1.132vh), 5px) clamp(6.56px, calc(2.966px + 0.755vh), 10px);padding:clamp(1.64px, calc(-5.551px + 1.132dvh), 5px) clamp(6.56px, calc(2.966px + 0.755dvh), 10px);gap:0}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.choices.lmgo-grid .lmgo-city .choice-top{height:clamp(13.94px, calc(-0.619px + 2.642vh), 24px);height:clamp(13.94px, calc(-0.619px + 2.642dvh), 24px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.choices.lmgo-grid .lmgo-city .choice-name-ar.lmgo-city-name{font-size:clamp(13.65px, calc(3.932px + 1.509vh), 18px);font-size:clamp(13.65px, calc(3.932px + 1.509dvh), 18px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-sequence .lmgo-slots{--lmgo-gap:clamp(3.28px, calc(-3.551px + 1.132vh), 7px);--lmgo-gap:clamp(3.28px, calc(-3.551px + 1.132dvh), 7px);--lmgo-row:clamp(24.6px, calc(-0.204px + 4.528vh), 42px);--lmgo-row:clamp(24.6px, calc(-0.204px + 4.528dvh), 42px);--lmgo-dot:clamp(22.14px, calc(19.449px + 1.132vh), 30px);--lmgo-dot:clamp(22.14px, calc(19.449px + 1.132dvh), 30px);margin:clamp(1.64px, calc(-8.068px + 1.509vh), 6px) 0 0;margin:clamp(1.64px, calc(-8.068px + 1.509dvh), 6px) 0 0}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-sequence .lmgo-slot-name{font-size:clamp(13.65px, calc(3.932px + 1.509vh), 18px);font-size:clamp(13.65px, calc(3.932px + 1.509dvh), 18px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-number{font-size:clamp(14.95px, calc(5.932px + 1.509vh), 20px);font-size:clamp(14.95px, calc(5.932px + 1.509dvh), 20px);padding-bottom:2px}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result{grid-template-columns:1fr 1fr;grid-template-rows:auto auto;gap:clamp(2.46px, calc(-4.551px + 1.132vh), 6px) 5px;gap:clamp(2.46px, calc(-4.551px + 1.132dvh), 6px) 5px;padding:clamp(3.28px, calc(-8.585px + 1.887vh), 9px) clamp(4.92px, calc(-4.068px + 1.509vh), 10px);padding:clamp(3.28px, calc(-8.585px + 1.887dvh), 9px) clamp(4.92px, calc(-4.068px + 1.509dvh), 10px);align-items:center}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-verdict{font-size:clamp(13.65px, calc(6.449px + 1.132vh), 17px);font-size:clamp(13.65px, calc(6.449px + 1.132dvh), 17px);line-height:1.2;padding:clamp(1.64px, calc(-0.517px + 0.377vh), 3px) 5px;padding:clamp(1.64px, calc(-0.517px + 0.377dvh), 3px) 5px;white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-correct-label{justify-content:flex-end;font-size:clamp(13px, calc(5.449px + 1.132vh), 16px);font-size:clamp(13px, calc(5.449px + 1.132dvh), 16px);padding:0}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-correct-label .lmgo-direction{display:none}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-correct{grid-column:1/-1;gap:clamp(2.46px, calc(-2.034px + 0.755vh), 5px) 6px;gap:clamp(2.46px, calc(-2.034px + 0.755dvh), 5px) 6px}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-correct li{font-size:clamp(13px, calc(5.449px + 1.132vh), 16px);font-size:clamp(13px, calc(5.449px + 1.132dvh), 16px);line-height:1.1;padding:clamp(0.82px, calc(-1.517px + 0.377vh), 2px) 6px;padding:clamp(0.82px, calc(-1.517px + 0.377dvh), 2px) 6px;gap:6px;white-space:nowrap}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-result .lmgo-correct .lmgo-correct-number{flex-basis:clamp(15.58px, calc(6.415px + 1.887vh), 24px);flex-basis:clamp(15.58px, calc(6.415px + 1.887dvh), 24px);width:clamp(15.58px, calc(6.415px + 1.887vh), 24px);width:clamp(15.58px, calc(6.415px + 1.887dvh), 24px);min-width:0;height:clamp(15.58px, calc(6.415px + 1.887vh), 24px);height:clamp(15.58px, calc(6.415px + 1.887dvh), 24px);font-size:clamp(13px, calc(5.449px + 1.132vh), 16px);font-size:clamp(13px, calc(5.449px + 1.132dvh), 16px)}
#root main.lmgo.lmgo-play.lmgo-play.is-revealed >.lmgo-actions .lmgo-primary{height:clamp(29.52px, calc(5.796px + 4.528vh), 48px);height:clamp(29.52px, calc(5.796px + 4.528dvh), 48px)}
#root main.lmgo.lmgo-play.lmgo-play >.lmgo-sequence .lmgo-slots .lmgo-slot .lmgo-slot-number .lmgo-digit{top:clamp(0px, calc(3.52px - .377vh), 1.8px);top:clamp(0px, calc(3.52px - .377dvh), 1.8px)}
/* ===== end geographic ordering redesign ===== */
'''

def _call_end(source, start):
    if source[start] != '(':
        raise SystemExit('step_order: expected call')
    depth = 0
    quote = None
    escape = False
    for i in range(start, len(source)):
        c = source[i]
        if quote:
            if escape:
                escape = False
            elif c == '\\':
                escape = True
            elif c == quote:
                quote = None
            continue
        if c in (chr(96), "'", '"'):
            quote = c
        elif c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth == 0:
                return i + 1
    raise SystemExit('step_order: unterminated call')

def apply_order(source, dst):
    def replace_once(text, old, new):
        n = text.count(old)
        if n != 1:
            raise SystemExit('step_order anchor count %d != 1: %s' % (n, old[:100]))
        return text.replace(old, new, 1)

    # Read the current output in case an earlier step wrote its own changes.
    source = open(dst, encoding='utf8').read()
    if 'function LmOrderSetup(' in source:
        return source
    b = chr(96)

    starts = list(re.finditer(r'function ag\(\{count:e,onCorrect:t,onDone:n,onExit:r[^}]*\}\)', source))
    if len(starts) != 1:
        raise SystemExit('step_order: ordering component not found')
    start = starts[0].start()
    marker = source.find('عرض النتيجة', start)
    if marker < 0:
        raise SystemExit('step_order: end of ordering component not found')
    ending = '})]})]})'
    end = source.index(ending, marker) + len(ending)
    if source[end] != '}':
        raise SystemExit('step_order: unexpected end of ordering component')
    end += 1

    js = JS.replace('__MAP__', json.dumps(ART['map'], ensure_ascii=False))
    js = js.replace('__COMPASS__', json.dumps(ART['compass'], ensure_ascii=False))
    source = source[:start] + js.strip() + '\n' + source[end:]

    call = 'q.jsx(ag,{count:L,onCorrect:h,'
    existing_sound = call + 'soundOn:u,onToggleSound:d,'
    if existing_sound not in source:
        source = replace_once(source, call, existing_sound)

    setup = 'q.jsx(ig,{title:se===' + b + 'tap' + b
    idx = source.find(setup)
    if idx < 0 or source.find(setup, idx + 1) >= 0:
        raise SystemExit('step_order: setup call not found')
    setup_end = _call_end(source, idx + len('q.jsx'))
    original = source[idx:setup_end]
    custom = ('q.jsx(LmOrderSetup,{count:L,max:22,onCount:e=>R(e),'
              'onStart:()=>P(' + b + 'order' + b + '),'
              'onBack:lmFromSyria.current?lmBackSyria:()=>P(' + b + 'menu' + b + ')})')
    condition = '(se===' + b + 'order' + b + '?' + custom + ':' + original + ')'
    source = source[:idx] + condition + source[setup_end:]

    css_path = os.path.join(os.path.dirname(os.path.abspath(dst)), 'lm-overrides.css')
    css = open(css_path, encoding='utf8').read() if os.path.exists(css_path) else ''
    begin = '/* ===== lm: geographic ordering redesign ===== */'
    finish = '/* ===== end geographic ordering redesign ===== */'
    if begin in css:
        x = css.index(begin)
        y = css.index(finish, x) + len(finish)
        css = css[:x].rstrip() + '\n' + css[y:].lstrip('\n')
    with open(css_path, 'w', encoding='utf8') as f:
        f.write(css.rstrip() + '\n' + CSS)
    print('Geographic ordering redesign applied')
    return source
