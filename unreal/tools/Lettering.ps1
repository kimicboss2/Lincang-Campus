# Extract only the required outlines at build time using local Windows fonts.
param([Parameter(Mandatory)][string]$OutputFile)
Add-Type -AssemblyName System.Drawing
$glyphs=@{}
$names=[Drawing.FontFamily]::Families.Name
foreach($line in '临沧市第一中学','爱国敬业诚信友善南门至圣先师墨香斋艺体楼勤学修德明辨笃实西沃班级信息高考加油心有目标脚下有路一二三四五六七八九十勤思善问笃学不倦沉着审题规范作答距高考还有天早读温故知新午间整理笔记晚自习回顾错题每周查漏补缺考前归教材新生入学教育F0123456789:'){
    $family=if($line.StartsWith('临') -and (Test-Path "$env:WINDIR\Fonts\simkai.ttf")){'KaiTi'}else{'Microsoft YaHei'}
    $font=[Drawing.FontFamily]::new($family)
    foreach($letter in $line.ToCharArray()){
        $path=[Drawing.Drawing2D.GraphicsPath]::new()
        $path.AddString([string]$letter,$font,0,256,[Drawing.PointF]::Empty,[Drawing.StringFormat]::GenericTypographic)
        $path.Flatten($null,0.55)
        $points=$path.PathPoints
        $types=$path.PathTypes
        $glyphs[[string]$letter]=@(for($i=0;$i -lt $points.Length;$i++){
            ,@([math]::Round($points[$i].X,2),[math]::Round($points[$i].Y,2),($types[$i] -band 7))
        })
        $path.Dispose()
    }
    $font.Dispose()
}
$glyphs | ConvertTo-Json -Depth 6 -Compress | Set-Content -LiteralPath $OutputFile -Encoding utf8
