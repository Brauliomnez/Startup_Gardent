import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, Package, DollarSign, Heart, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Welcome() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: Heart,
      title: "Welcome, Entrepreneur! 🌟",
      message: "You're taking the first step from self-employment to building a real business. We're here to make it easy!",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: Package,
      title: "Track Your Products Simply",
      message: "Add what you sell in seconds. Name, price, and you're done! Photos are optional - whatever works for you.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: DollarSign,
      title: "Record Sales in One Tap",
      message: "Sold something? Just tap the product and quantity. We'll automatically update your inventory and calculate your profit!",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: TrendingUp,
      title: "Watch Your Business Grow",
      message: "See your daily sales, profits, and get alerts when stock is low. Simple numbers that help you make smart decisions.",
      color: "from-orange-500 to-amber-500"
    },
    {
      icon: Sparkles,
      title: "You're Ready to Start!",
      message: "Don't worry - you can't break anything! Every feature is designed to be simple and forgiving. Let's begin your journey!",
      color: "from-purple-500 to-pink-500"
    }
  ];

  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      navigate(createPageUrl("Dashboard"));
    }
  };

  const handleSkip = () => {
    navigate(createPageUrl("Dashboard"));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          {/* Icon */}
          <div className={`w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br ${currentStep.color} flex items-center justify-center shadow-lg`}>
            <currentStep.icon className="w-12 h-12 text-white" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {currentStep.title}
          </h1>

          {/* Message */}
          <p className="text-lg text-gray-600 mb-12 leading-relaxed px-4">
            {currentStep.message}
          </p>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 mb-8">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all ${
                  index === step
                    ? "w-8 bg-orange-500"
                    : index < step
                    ? "w-2 bg-orange-300"
                    : "w-2 bg-gray-300"
                }`}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleNext}
              size="lg"
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-lg py-6 rounded-2xl shadow-lg"
            >
              {step < steps.length - 1 ? "Continue" : "Start My Journey"}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>

            {step < steps.length - 1 && (
              <Button
                onClick={handleSkip}
                variant="ghost"
                className="w-full text-gray-500 hover:text-gray-700"
              >
                Skip Tutorial
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}