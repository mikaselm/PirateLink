import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function FontShowcase() {
  const fonts = [
    {
      name: "Pirata One",
      className: "font-pirate",
      description: "Classic pirate adventure font",
      sample: "Ahoy Matey! ⚓"
    },
    {
      name: "Creepster",
      className: "font-creepy", 
      description: "Spooky horror-style pirate font",
      sample: "Dead Men Tell No Tales 💀"
    },
    {
      name: "Jolly Lodger",
      className: "font-jolly",
      description: "Fun carnival pirate display font",
      sample: "Yo Ho Ho! 🏴‍☠️"
    },
    {
      name: "Uncial Antiqua",
      className: "font-ancient",
      description: "Medieval manuscript style",
      sample: "Ancient Sea Charts 📜"
    },
    {
      name: "Cinzel",
      className: "font-elegant",
      description: "Elegant serif for headings",
      sample: "Captain's Quarters ⚔️"
    },
    {
      name: "IM Fell English",
      className: "font-fell",
      description: "Historical English manuscript font",
      sample: "Ye Olde Treasure Map 🗺️"
    },
    {
      name: "IM Fell English SC",
      className: "font-fell-sc", 
      description: "Small caps version of IM Fell English",
      sample: "ANCIENT MARINER'S LOG ⚓"
    },
    {
      name: "Default Sans",
      className: "font-sans",
      description: "System default (clean & readable)",
      sample: "Modern Interface Text"
    },
    {
      name: "Default Serif", 
      className: "font-serif",
      description: "Traditional serif fonts",
      sample: "Formal Document Text"
    },
    {
      name: "Default Mono",
      className: "font-mono", 
      description: "Monospace for code/data",
      sample: "Code: treasure.location = 'X'"
    }
  ];

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold font-pirate text-slate-dark mb-2">
          Available Fonts Showcase
        </h2>
        <p className="text-slate-medium">
          See all the fonts you can use in the app
        </p>
      </div>

      <div className="grid gap-4">
        {fonts.map((font, index) => (
          <Card key={index} className="content-overlay">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span className="text-lg">{font.name}</span>
                <code className="text-sm bg-slate-light px-2 py-1 rounded">
                  {font.className}
                </code>
              </CardTitle>
              <CardDescription>{font.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl ${font.className} text-slate-dark`}>
                {font.sample}
              </div>
              <div className={`text-sm mt-2 ${font.className} text-slate-medium`}>
                The quick brown fox jumps over the lazy dog. 1234567890
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <h3 className="font-bold text-amber-800 mb-2">How to Use These Fonts:</h3>
        <div className="text-amber-700 text-sm space-y-1">
          <p>• Add the className to any element: <code className="bg-amber-100 px-1 rounded">className="font-pirate"</code></p>
          <p>• Combine with other classes: <code className="bg-amber-100 px-1 rounded">className="font-pirate text-2xl text-ocean-teal"</code></p>
          <p>• Use in headings, buttons, or any text element</p>
        </div>
      </div>
    </div>
  );
}