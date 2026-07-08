"use client";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { text } from "stream/consumers";
import {GoogleGenAI} from "@google/genai";
import { Button } from "@base-ui/react";
import Markdown from "react-markdown";

const client = new GoogleGenAI({
  apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,

});
const fileToBase64 = (file:File): Promise<string> => {
  return new Promise((resolve, reject) =>{
    const reader =new FileReader();
    reader.onload =() => {
      const result =reader.result as string ;
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const AiFoodPage = () => {
  const [image, setImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState("");
  const [resonse, setResponse] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    const imageUrl = URL.createObjectURL(file);
    setPreviewImage(imageUrl);
  };

  const handleDivClick = () => {
    fileInputRef.current?.click();
  };
  const handleGenerate = async () =>{
    const base64 = await fileToBase64(image!);
    try{

     const interaction = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData : {
            mimeType: image!.type,
            data : base64,
          },
        },{
          text: `Analyze this food image.
          Return the result in Markdown:
          #Food name
          ## Ingredients
          -ingredient 1
          -ingredient 2
          ## Estimated Nutrition
          -Calories:
          -Protein:
          -Carbs:
          -Fat:
          `,
        },
      ],
    });
    console.log(interaction);
    setResponse(interaction.text);
  
  }catch (error){
    console.log("ERROR", error);
  }
};
  return (
    <div className="w-full h-full">
      <div className="w-full h-14 py-4 px-12 flex justify-between border">
        <h1 className="font-bold">AI tools</h1>
      </div>

      <div className="w-full px-6 py-6 gap-6 flex justify-center items-center">
        <Tabs defaultValue="image-analysis" className="w-[400px]">
          <TabsList>
            <TabsTrigger value="image-analysis">Image analysis</TabsTrigger>
            <TabsTrigger value="analytics">Ingredient recognition</TabsTrigger>
            <TabsTrigger value="reports">Image creator</TabsTrigger>
          </TabsList>

          <TabsContent value="image-analysis">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src="/Vector.png" alt="" className="w-5 h-5" />
                  Image analysis
                </CardTitle>
                <CardDescription>
                  <p>Upload a food photo, and AI will detect the ingredients.</p>
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleChange}
                />

                <div
                  onClick={handleDivClick}
                  className="border border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition"
                >
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="preview"
                      className="max-h-48 rounded-md object-contain"
                    />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 mb-2" />
                      <p>Click to upload a photo</p>
                    </>
                  )}
                </div>

                {image && (
                  <p className="mt-2 text-xs">{image.name} sonogdloo.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Analytics</CardTitle>
                <CardDescription>
                  Track performance and user engagement metrics. Monitor trends and
                  identify growth opportunities.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Page views are up 25% compared to last month.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Reports</CardTitle>
                <CardDescription>
                  Generate and download your detailed reports. Export data in
                  multiple formats for analysis.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                You have 5 reports ready and available to export.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AiFoodPage;