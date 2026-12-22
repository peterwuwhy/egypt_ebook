from PIL import Image
im=Image.open('../img/a_giza.jpg').convert('RGB');b=Image.open('../img/o_lotus.jpg').convert('RGB')
h=im.height;w=h*512/400;cx=im.width*.485;im=im.crop((int(cx-w/2),0,int(cx+w/2),h)).resize((512,400),Image.LANCZOS)
o=Image.new('RGB',(512,512),'#12305c');o.paste(im,(0,0));bh=112;bw=128;b=b.resize((bw,round(b.height*bw/b.width)),Image.LANCZOS)
for x in range(4):o.paste(b.crop((0,0,bw,bh)),(x*bw,400))
o.save('icon.png');[o.resize((s,s),Image.LANCZOS).save(f'site/icon-{s}.png') for s in(180,512)]
